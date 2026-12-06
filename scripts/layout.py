"""Generate static navigation shared across pages."""
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "dist"
links = {"index.html":"Inicio", "explorador.html":"Explorador", "casos.html":"Casos", "guia.html":"Guía", "contacto.html":"Contacto"}
for path in root.glob("*.html"):
    html = re.sub(r"<!-- layout:start -->.*?<!-- layout:end -->", "", path.read_text(), flags=re.S)
    nav = "".join(f'<a href="{url}"' + (' aria-current="page"' if path.name == url else '') + f'>{title}</a>' for url, title in links.items())
    mark = '<svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2"><circle cx="20" cy="20" r="17"/><path d="M4 24c9-13 19 11 32-9M6 28c10-12 17 9 28-6M8 16c10-9 16 7 25-2"/><circle cx="26" cy="9" r="2" fill="currentColor" stroke="none"/></svg>'
    head = f'<a class="skip" href="#contenido">Saltar al contenido</a><header class="mast"><div class="sitebar"><a href="index.html" class="brand">{mark}<b>NISAR</b><span>Observatorio<br>satelital</span></a><nav aria-label="Principal">{nav}</nav></div></header>'
    foot = '<footer class="sitefooter"><div class="sitefoot"><p>Observatorio Satelital para la Búsqueda Humanitaria</p><p><a href="guia.html#privacidad">Privacidad</a> · <a href="tecnica.html">Documentación</a> · <a href="contacto.html">Contacto</a></p><small lang="en">Powered by OpenAI</small></div></footer>'
    def block(s): return '<!-- layout:start -->' + s + '<!-- layout:end -->'
    html = re.sub(r"<body[^>]*>", lambda m:m.group()+block(head), html, count=1).replace("</body>",block(foot)+"</body>")
    if not re.search(r'<main[^>]*\bid=',html): html = html.replace('<main','<main id="contenido"',1)
    path.write_text(html)
