const email = document.getElementById("email");
const button = document.getElementById("copiar");
const notice = document.getElementById("aviso");
button.hidden = false;
button.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(email.value);
    notice.textContent = "Correo copiado.";
  } catch {
    email.focus();
    email.select();
    notice.textContent = "La dirección está seleccionada. Usa la opción Copiar de tu dispositivo.";
  }
});
