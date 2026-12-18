// Marks an invoice as paid when its button is pressed.
document.querySelectorAll('[data-pay]').forEach((button) => {
  button.addEventListener('click', () => {
    const row = button.closest('.invoice');
    row.querySelector('.status').textContent = 'Paid';
    button.disabled = true;
  });
});
