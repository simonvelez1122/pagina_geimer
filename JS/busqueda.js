document.querySelectorAll('form[action="Busqued.html"]').forEach((form) => {
  const input = form.querySelector('input[name="q"]');

  if (!input) {
    return;
  }

  input.addEventListener('input', () => input.setCustomValidity(''));

  form.addEventListener('submit', (event) => {
    const consulta = input.value.trim();

    if (consulta.length < 2) {
      event.preventDefault();
      input.setCustomValidity('Escribe al menos 2 caracteres para buscar.');
      input.reportValidity();
      return;
    }

    input.value = consulta;
  });
});