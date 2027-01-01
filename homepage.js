const menuButton = document.querySelector('.menu-button')
const navigation = document.querySelector('#home-nav')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

function scrollPageTo(top) {
  window.scrollTo({ top, behavior: reducedMotion.matches ? 'instant' : 'smooth' })
}

const backToTop = document.querySelector('.back-to-top')

function updateBackToTop() {
  backToTop.hidden = window.scrollY < 480
}

window.addEventListener('scroll', updateBackToTop, { passive: true })
backToTop.addEventListener('click', () => {
  if (location.hash) {
    const topUrl = new URL(location.href)
    topUrl.hash = ''
    history.pushState(null, '', topUrl)
  }
  document.querySelector('.mast .brand').focus({ preventScroll: true })
  scrollPageTo(0)
})
updateBackToTop()

const clientsBand = document.querySelector('.clients-band')
const logoWindow = document.querySelector('.client-window')

const homeHeader = document.querySelector('.home-header')
const headerTopZone = 16
const headerHideDistance = 12
const headerRevealDistance = 6
let scrollBoundary = Math.max(0, window.scrollY)
let scrollFrame = 0

function updateHeader() {
  scrollFrame = 0
  const bottom = document.documentElement.scrollHeight - window.innerHeight
  const current = Math.max(0, Math.min(window.scrollY, bottom))
  const scrolled = current > headerTopZone
  homeHeader.classList.toggle('is-scrolled', scrolled)

  if (!scrolled || navigation.classList.contains('open') || homeHeader.querySelector(':focus-visible')) {
    homeHeader.classList.remove('is-hidden')
    scrollBoundary = current
    return
  }

  // Measure from the furthest point reached so small wheel and touch movements add up.
  const hidden = homeHeader.classList.contains('is-hidden')
  scrollBoundary = hidden ? Math.max(scrollBoundary, current) : Math.min(scrollBoundary, current)
  const travel = current - scrollBoundary
  if (hidden ? travel <= -headerRevealDistance : travel >= headerHideDistance) {
    homeHeader.classList.toggle('is-hidden', !hidden)
    scrollBoundary = current
  }
}

window.addEventListener('scroll', () => {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateHeader)
}, { passive: true })
updateHeader()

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

  if (event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const link = event.target.closest('a[href^="#"]')
  if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return
  const target = document.getElementById(link.hash.slice(1))
  if (!target) return

  event.preventDefault()
  if (link.hash !== location.hash) history.pushState(null, '', link.hash)
  if (!target.hasAttribute('tabindex')) target.tabIndex = -1
  target.focus({ preventScroll: true })

  const clearance = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
  scrollPageTo(window.scrollY + target.getBoundingClientRect().top - clearance)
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
let heroTransition = null
let heroAnimations = []

reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) heroAnimations.forEach(animation => animation.finish())
})

function setHeroOrientation() {
  heroTablist.setAttribute('aria-orientation', heroMobile.matches ? 'horizontal' : 'vertical')
}

async function selectHero(index) {
  const request = ++heroRequest
  if (index === heroSelected && !heroTransition) return

  const image = heroPhotos[index]
  image.loading = 'eager'
  let imageReady = false
  try {
    await image.decode()
    imageReady = true
  } catch {
    // Keep the product information and action available on a failed image load.
  }
  if (heroTransition) await heroTransition
  if (request !== heroRequest || index === heroSelected) return

  // Finish the current move before starting the latest request.
  heroTransition = switchHero(index, imageReady)
  await heroTransition
  heroTransition = null
}

function showHero(index, imageReady) {
  const transferFocus = heroPanels[heroSelected].contains(document.activeElement)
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
  if (transferFocus) heroPanels[index].querySelector('.hero-action').focus({ preventScroll: true })
}

async function switchHero(index, imageReady) {
  const previous = heroSelected
  const incoming = heroPhotos[index]
  const outgoing = heroPhotos[previous]
  if (imageReady) incoming.hidden = false

  if (!imageReady || outgoing.hidden || reducedMotion.matches || typeof incoming.animate !== 'function') {
    showHero(index, imageReady)
    outgoing.hidden = true
    return
  }

  const direction = index > previous ? 1 : -1
  incoming.classList.add('is-entering')
  outgoing.classList.add('is-leaving')
  const slideTiming = { duration: 650, easing: 'cubic-bezier(.5, .06, .21, 1)', fill: 'both' }
  const photoMotion = [
    incoming.animate([
      { transform: `translateY(${direction * 100}%)` }, { transform: 'translateY(0)' }
    ], slideTiming),
    outgoing.animate([
      { transform: 'translateY(0)' }, { transform: `translateY(${-direction * 18}%)` }
    ], slideTiming)
  ]

  const copyOut = [heroHeading, heroPanels[previous], heroScene].map(element => element.animate([
    { opacity: 1, transform: 'translateY(0)' },
    { opacity: 0, transform: `translateY(${-direction * 8}px)` }
  ], { duration: 180, easing: 'ease-in', fill: 'forwards' }))

  heroAnimations = [...photoMotion, ...copyOut]
  await Promise.all(copyOut.map(animation => animation.finished))
  showHero(index, imageReady)
  copyOut.forEach(animation => animation.cancel())

  const copyIn = reducedMotion.matches ? [] : [heroHeading, heroPanels[index], heroScene].map(element => element.animate([
    { opacity: 0, transform: `translateY(${direction * 12}px)` },
    { opacity: 1, transform: 'translateY(0)' }
  ], { duration: 380, easing: 'cubic-bezier(.22, 1, .36, 1)' }))

  heroAnimations = [...photoMotion, ...copyIn]
  await Promise.all(heroAnimations.map(animation => animation.finished))
  outgoing.hidden = true
  outgoing.classList.remove('is-leaving')
  incoming.classList.remove('is-entering')
  heroAnimations.forEach(animation => animation.cancel())
  heroAnimations = []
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
