const menuButton = document.querySelector('.menu-button')
const navigation = document.querySelector('#home-nav')

const backToTop = document.querySelector('.back-to-top')

function updateBackToTop() {
  backToTop.hidden = window.scrollY < 480
}

window.addEventListener('scroll', updateBackToTop, { passive: true })
backToTop.addEventListener('click', () => {
  document.querySelector('.mast .brand').focus({ preventScroll: true })
  window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  updateBackToTop()
})
updateBackToTop()

const clientsBand = document.querySelector('.clients-band')
const logoWindow = document.querySelector('.client-window')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

function updateClientSlider() {
  const animate = !reducedMotion.matches
  clientsBand.toggleAttribute('data-slider', animate)
  if (animate) {
    logoWindow.scrollLeft = 0
    logoWindow.removeAttribute('tabindex')
  } else {
    logoWindow.tabIndex = 0
  }
}

reducedMotion.addEventListener('change', updateClientSlider)
updateClientSlider()

function setMenu(open) {
  navigation.classList.toggle('open', open)
  menuButton.setAttribute('aria-expanded', String(open))
}

menuButton.addEventListener('click', () => setMenu(!navigation.classList.contains('open')))
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false)
    menuButton.focus()
  }
})

const families = Array.from(document.querySelectorAll('.family'))
function selectFamily(selected) {
  if (selected.getAttribute('aria-selected') === 'true') return
  for (const family of families) {
    const active = family === selected
    family.setAttribute('aria-selected', String(active))
    family.tabIndex = active ? 0 : -1
    document.getElementById(family.getAttribute('aria-controls')).hidden = !active
  }
  animateProductSwitch(document.getElementById(selected.getAttribute('aria-controls')).querySelector('.plate'))
}

families.forEach((family, index) => {
  family.addEventListener('click', () => selectFamily(family))
  family.addEventListener('keydown', event => {
    const next = {
      ArrowDown: (index + 1) % families.length,
      ArrowUp: (index + families.length - 1) % families.length,
      Home: 0,
      End: families.length - 1
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    selectFamily(families[next])
    families[next].focus()
  })
})

const hero = document.querySelector('.product-hero')
const heroPicker = hero.querySelector('.hero-picker')
const heroTablist = hero.querySelector('.hero-choices')
const heroTabs = Array.from(heroTablist.querySelectorAll('.hero-choice'))
const heroPhotos = Array.from(hero.querySelectorAll('.hero-photo'))
const heroPanels = heroTabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')))
const heroHeading = hero.querySelector('h1')
const heroScene = hero.querySelector('.hero-scene')
const heroMobile = window.matchMedia('(max-width: 800px)')
let heroSelected = 0
let heroRequest = 0

function setHeroOrientation() {
  heroTablist.setAttribute('aria-orientation', heroMobile.matches ? 'horizontal' : 'vertical')
}

async function selectHero(index) {
  const request = ++heroRequest
  if (index === heroSelected) return

  const image = heroPhotos[index]
  image.loading = 'eager'
  let imageReady = false
  try {
    await image.decode()
    imageReady = true
  } catch {
    // Keep the product information and action available on a failed image load.
  }
  if (request !== heroRequest) return

  if (imageReady && image.hidden) {
    image.hidden = false
    image.getBoundingClientRect()
  }
  heroSelected = index
  heroTabs.forEach((tab, position) => {
    const selected = position === index
    tab.setAttribute('aria-selected', String(selected))
    if (!heroTablist.contains(document.activeElement)) tab.tabIndex = selected ? 0 : -1
    heroPanels[position].hidden = !selected
    heroPhotos[position].classList.toggle('is-current', selected && imageReady)
  })
  const [first, second] = heroPanels[index].dataset.heading.split('|')
  heroHeading.replaceChildren(first, document.createElement('br'), second)
  heroScene.textContent = heroPanels[index].dataset.scene
}

heroTabs.forEach((tab, index) => {
  tab.addEventListener('focus', () => {
    heroTabs.forEach(item => { item.tabIndex = item === tab ? 0 : -1 })
  })
  tab.addEventListener('click', () => selectHero(index))
  tab.addEventListener('keydown', event => {
    const row = heroMobile.matches ? 2 : 1
    const count = heroTabs.length
    const target = {
      ArrowUp: (index - row + count) % count,
      ArrowDown: (index + row) % count,
      ArrowLeft: (index - 1 + count) % count,
      ArrowRight: (index + 1) % count,
      Home: 0,
      End: count - 1
    }[event.key]
    if (target === undefined) return
    event.preventDefault()
    heroTabs[target].focus()
  })
})

heroTablist.addEventListener('focusout', event => {
  if (heroTablist.contains(event.relatedTarget)) return
  heroTabs.forEach((tab, index) => { tab.tabIndex = index === heroSelected ? 0 : -1 })
})

for (const link of hero.querySelectorAll('[data-hero-family]')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const family = document.getElementById('select-' + link.dataset.heroFamily)
    selectFamily(family)
    family.focus({ preventScroll: true })
  })
}

heroMobile.addEventListener('change', setHeroOrientation)
setHeroOrientation()
heroPicker.hidden = false

const dealerQuery = document.querySelector('#dealer-query')
const dealerState = document.querySelector('#dealer-state')
const dealerStatus = document.querySelector('#dealer-status')
const clearQuery = document.querySelector('#clear-query')
const locations = Array.from(document.querySelectorAll('.location'))

function filterLocations() {
  const query = dealerQuery.value.trim().toLocaleLowerCase('en-IN')
  let matches = 0
  for (const location of locations) {
    const visible = (!dealerState.value || location.dataset.state === dealerState.value) && location.textContent.toLocaleLowerCase('en-IN').includes(query)
    location.hidden = !visible
    if (visible) matches++
  }
  clearQuery.hidden = !query && !dealerState.value
  document.querySelector('.dealer-empty').hidden = matches > 0
  if (!query && !dealerState.value) dealerStatus.textContent = locations.length + ' listed locations'
  else if (matches) dealerStatus.textContent = matches + (matches === 1 ? ' matching location' : ' matching locations')
  else dealerStatus.textContent = 'No matching location. Try a neighbouring city or contact sales below.'
}
dealerQuery.addEventListener('input', filterLocations)
dealerState.addEventListener('change', filterLocations)
clearQuery.addEventListener('click', () => {
  dealerQuery.value = ''
  dealerState.value = ''
  filterLocations()
  dealerQuery.focus()
})

const enquiry = document.querySelector('#project-enquiry')
const draft = document.querySelector('#enquiry-draft')
enquiry.addEventListener('input', () => { draft.hidden = true })
enquiry.addEventListener('submit', event => {
  event.preventDefault()
  const values = new FormData(enquiry)
  values.set('Product', enquiry.elements.Product.selectedOptions[0].textContent)
  const message = Array.from(values, ([name, value]) => name + ': ' + value.trim()).join('\n')
  const body = encodeURIComponent(message)
  draft.querySelector('pre').textContent = message
  document.querySelector('#draft-email').href = 'mailto:info@saraswatiplastotech.com?subject=Product%20enquiry&body=' + body
  document.querySelector('#draft-wa').href = 'https://wa.me/?text=' + body
  draft.hidden = false
  document.querySelector('#draft-email').focus()
})

// Animate figures once when the section enters view. Final values remain in HTML.
const counters = [...document.querySelectorAll('[data-count]')]
let counterFrame
function finishCounters() {
  cancelAnimationFrame(counterFrame)
  for (const counter of counters) counter.textContent = Number(counter.dataset.count).toLocaleString('en-IN')
}
const counterObserver = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return
  counterObserver.disconnect()
  if (reducedMotion.matches) return finishCounters()
  const start = performance.now()
  function tick(now) {
    const progress = Math.min((now - start) / 1400, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    for (const counter of counters) counter.textContent = Math.round(Number(counter.dataset.count) * eased).toLocaleString('en-IN')
    if (progress < 1) counterFrame = requestAnimationFrame(tick)
  }
  counterFrame = requestAnimationFrame(tick)
}, { threshold: 0.35 })
counterObserver.observe(document.querySelector('.figures'))
reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) finishCounters() })
