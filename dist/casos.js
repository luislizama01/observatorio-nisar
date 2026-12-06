const channel = document.getElementById("case-channel");
const frame = document.getElementById("case-frame");
const slider = document.getElementById("case-mix");
const dates = { "20261023": "23 de octubre", "20261104": "4 de noviembre" };
function updateImage() {
  const difference = frame.value === "cambio";
  const img = document.getElementById("case-frame-img");
  img.src = "./assets/nashville/" + channel.value + "-" + frame.value + ".png";
  img.alt = difference
    ? "Cambio en el retorno " + channel.value + " entre el 23 de octubre y el 4 de noviembre de 2026."
    : "Intensidad radar " + channel.value + " del " + dates[frame.value] + " de 2026.";
  document.getElementById("case-scale").classList.toggle("difference", difference);
  document.getElementById("case-label").textContent = channel.value + " · " + (difference
    ? "Cambio. Azul, −6 dB o menos; blanco, 0; naranja, +6 dB o más."
    : dates[frame.value] + " de 2026. Negro, −24 dB o menos; blanco, 0 dB o más.");
}
function updateOptical() {
  document.getElementById("case-optical").style.opacity = String(Number(slider.value) / 100);
  document.getElementById("case-percent").value = slider.value + " %";
}
channel.addEventListener("change", updateImage);
frame.addEventListener("change", updateImage);
slider.addEventListener("input", updateOptical);
updateImage();
updateOptical();
