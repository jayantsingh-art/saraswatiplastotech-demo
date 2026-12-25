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

// Adapt the reference only for the shared pill and text-link components.
for (const control of document.querySelectorAll('.pill, .textlink')) {
  const text = [...control.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim())
  if (!text) continue

  const caption = text.textContent.trim().replace(/\s*[↗→↓↑]$/u, '')
  for (const icon of control.querySelectorAll(':scope > span')) {
    if (/^[↗→↓↑]$/u.test(icon.textContent.trim())) icon.remove()
  }

  const label = document.createElement('span')
  label.className = 'control-label'
  label.textContent = caption
  const hoverCopy = document.createElement('span')
  hoverCopy.className = 'cta-hover-copy'
  hoverCopy.setAttribute('aria-hidden', 'true')
  hoverCopy.textContent = caption
  label.append(hoverCopy)
  text.replaceWith(label)

  const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  arrow.setAttribute('class', 'cta-arrow')
  arrow.setAttribute('viewBox', '0 0 24 24')
  arrow.setAttribute('fill', 'none')
  arrow.setAttribute('stroke', 'currentColor')
  arrow.setAttribute('stroke-width', '3')
  arrow.setAttribute('aria-hidden', 'true')
  arrow.setAttribute('focusable', 'false')
  const path = document.createElementNS(arrow.namespaceURI, 'path')
  path.setAttribute('stroke-linecap', 'round')
  path.setAttribute('stroke-linejoin', 'round')
  path.setAttribute('d', 'M14 5l7 7m0 0l-7 7m7-7H3')
  arrow.append(path)
  control.append(arrow)
}
