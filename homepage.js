const menuButton = document.querySelector('.menu-button')
const navigation = document.querySelector('#home-nav')

const backToTop = document.querySelector('.back-to-top')

function updateBackToTop() {
  backToTop.hidden = window.scrollY < 480
}

window.addEventListener('scroll', updateBackToTop, { passive: true })
backToTop.addEventListener('click', () => {
  document.querySelector('.mast .brand').focus({ preventScroll: true })
  window.scrollTo({ top: 0, behavior: 'instant' })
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
  for (const family of families) {
    const active = family === selected
    family.setAttribute('aria-selected', String(active))
    family.tabIndex = active ? 0 : -1
    document.getElementById(family.getAttribute('aria-controls')).hidden = !active
  }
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

const dealerQuery = document.querySelector('#dealer-query')
const dealerStatus = document.querySelector('#dealer-status')
const clearQuery = document.querySelector('#clear-query')
const locations = Array.from(document.querySelectorAll('.location'))

function filterLocations() {
  const query = dealerQuery.value.trim().toLocaleLowerCase('en-IN')
  let matches = 0
  for (const location of locations) {
    const visible = query.length > 0 && location.textContent.toLocaleLowerCase('en-IN').includes(query)
    location.hidden = !visible
    if (visible) matches++
  }
  clearQuery.hidden = !query
  if (!query) dealerStatus.textContent = 'Search ' + locations.length + ' listed locations across India.'
  else if (matches) dealerStatus.textContent = matches + (matches === 1 ? ' matching location' : ' matching locations')
  else dealerStatus.textContent = 'No matching location. Try a neighbouring city or contact sales below.'
}
dealerQuery.addEventListener('input', filterLocations)
clearQuery.addEventListener('click', () => {
  dealerQuery.value = ''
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
