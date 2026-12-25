for (const specimen of document.querySelectorAll('.specimen')) {
  const controls = specimen.querySelectorAll('[data-choice]')
  for (const button of controls) {
    button.addEventListener('click', () => {
      specimen.dataset.view = button.dataset.choice
      for (const control of controls) {
        control.setAttribute('aria-pressed', String(control === button))
      }
    })
  }
}
