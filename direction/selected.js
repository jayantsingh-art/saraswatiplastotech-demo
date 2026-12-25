const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
const switchAnimations = new Map()

function animateProductSwitch(element) {
  switchAnimations.get(element)?.cancel()
  if (motionPreference.matches) return
  const animation = element.animate([
    { opacity: 0, transform: 'translateY(7px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ], { duration: 260, easing: 'cubic-bezier(.2,.7,.3,1)' })
  switchAnimations.set(element, animation)
  animation.onfinish = () => switchAnimations.delete(element)
}

motionPreference.addEventListener('change', () => {
  if (!motionPreference.matches) return
  for (const animation of switchAnimations.values()) animation.cancel()
  switchAnimations.clear()
})

for (const specimen of document.querySelectorAll('.specimen')) {
  const controls = specimen.querySelectorAll('[data-choice]')
  for (const button of controls) {
    button.addEventListener('click', () => {
      if (specimen.dataset.view === button.dataset.choice) return
      specimen.dataset.view = button.dataset.choice
      for (const control of controls) {
        control.setAttribute('aria-pressed', String(control === button))
      }
      const image = specimen.querySelector(button.dataset.choice === 'drawing' ? '.linework' : '.render')
      animateProductSwitch(image)
    })
  }
}

// Keep hover underlines on the label, never on the adjacent arrow.
for (const control of document.querySelectorAll('.pill, .textlink')) {
  for (const node of [...control.childNodes]) {
    if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) continue
    const label = document.createElement('span')
    label.className = 'control-label'
    node.replaceWith(label)
    label.append(node)
  }
}
