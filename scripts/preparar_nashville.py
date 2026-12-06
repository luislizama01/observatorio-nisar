"""Regenera el caso público de Nashville a partir de los recortes incluidos. Python 3 + GDAL, NumPy, Pillow."""
from pathlib import Path
import json

import numpy as np
from osgeo import gdal
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
INPUT = ROOT / "research/nashville"
OUTPUT = ROOT / "dist/assets/nashville"
OUTPUT.mkdir(parents=True, exist_ok=True)
DATES = ("20261023", "20261104")
FILES = [next(INPUT.glob(f"*{date}T*_mask_subsetted.tif")) for date in DATES]
gdal.UseExceptions()


def grid(ds):
    return ds.GetGeoTransform(), ds.GetProjection(), (ds.RasterYSize, ds.RasterXSize)


def read(ds):
    a = ds.ReadAsArray().astype("float64")
    nodata = ds.GetRasterBand(1).GetNoDataValue()
    if nodata is not None:
        a[a == nodata] = np.nan
    return a


def render(a, limits, colors, filename):
    positions = np.linspace(*limits, len(colors))
    finite = np.isfinite(a)
    rgba = np.zeros((*a.shape, 4), dtype=np.uint8)
    for channel in range(3):
        rgba[:, :, channel][finite] = np.round(np.interp(a[finite], positions, np.array(colors)[:, channel]))
    rgba[:, :, 3] = 255 * finite
    Image.fromarray(rgba).save(OUTPUT / filename)


target = gdal.Open(str(FILES[0]))
transform, projection, shape = grid(target)
valid = np.ones(shape, dtype=bool)
arrays = {}
for date, filename in zip(DATES, FILES):
    mask_ds = gdal.Open(str(filename))
    if grid(mask_ds) != grid(target):
        raise ValueError("Distinta cuadrícula en máscaras")
    mask = read(mask_ds)
    valid &= (mask >= 1) & (mask <= 254)
    for channel in ("HH", "HV"):
        ds = gdal.Open(str(filename).replace("_mask_subsetted", f"_{channel*2}_subsetted"))
        if grid(ds) != grid(target):
            raise ValueError("Distinta cuadrícula en potencia")
        power = read(ds)
        valid &= np.isfinite(power) & (power > 0)
        arrays[date, channel] = power

out = gdal.GetDriverByName("GTiff").Create(
    str(OUTPUT / "cambio-dB.tif"), shape[1], shape[0], 2, gdal.GDT_Float32,
    options=["COMPRESS=DEFLATE", "PREDICTOR=3"],
)
out.SetGeoTransform(transform)
out.SetProjection(projection)
out.SetMetadata({"DATE_1_UTC":"2026-10-23", "DATE_2_UTC":"2026-11-04","CMR_CONCEPT_IDS":"G4404261591-ASF G4405013193-ASF","EQUATION":"10log10(P2/P1) on common valid support","CRID":"P05036"})
gray = [(0,0,0),(255,255,255)]
diverging = [(40,91,150),(245,245,240),(163,61,17)]
for index, channel in enumerate(("HH","HV"), start=1):
    for date in DATES:
        power = arrays[date, channel]
        db = np.full(shape, np.nan)
        db[valid] = 10 * np.log10(power[valid])
        render(db, (-24,0), gray, f"{channel}-{date}.png")
        arrays[date, channel] = db
    difference = arrays[DATES[1], channel] - arrays[DATES[0], channel]
    render(difference, (-6,6), diverging, f"{channel}-cambio.png")
    band = out.GetRasterBand(index)
    band.SetDescription(f"{channel}_20261104_minus_20261023_dB")
    band.SetUnitType("dB")
    band.SetNoDataValue(-9999)
    band.WriteArray(np.where(valid, difference, -9999))
out = None

# La escena S2 usa el mismo CRS pero su origen está desplazado. Ajustar por coordenadas.
x, dx, _, y, _, dy = transform
bounds = (x, y + shape[0]*dy, x + shape[1]*dx, y)
def optical(suffix):
    scene = next(INPUT.glob("*_" + suffix + ".tif"))
    dest = gdal.Warp("", str(scene), format="MEM", outputBounds=bounds,
                     width=shape[1], height=shape[0], dstSRS=projection,
                     resampleAlg="near", dstNodata=0)
    return read(dest)
red, scl = optical("red"), optical("scl")
good = np.isfinite(red) & np.isin(scl, [4,5])
red[~good] = np.nan
render(red, tuple(np.percentile(red[good], [2,98])), gray, "sentinel-rojo.png")
print(json.dumps({"celdas":valid.size, "validas":int(valid.sum()), "opticas":int(good.sum()), "shape":shape}))
