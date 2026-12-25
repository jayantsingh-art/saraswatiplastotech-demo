for (const link of document.querySelectorAll('[data-enquiry-product]')) {
  link.addEventListener('click', () => {
    const product = document.querySelector('#project-enquiry select[name="Product"]')
    product.value = link.dataset.enquiryProduct
    product.dispatchEvent(new Event('input', { bubbles: true }))
    document.querySelector('#enquiry').scrollIntoView()
    product.focus({ preventScroll: true })
  })
}

for (const link of document.querySelectorAll('[data-show-dealers]')) {
  link.addEventListener('click', () => {
    const locations = document.querySelectorAll('.location')
    for (const location of locations) location.hidden = false
    document.querySelector('#dealer-query').value = ''
    document.querySelector('#dealer-status').textContent = locations.length + ' listed locations'
    document.querySelector('#clear-query').hidden = false
    document.querySelector('#dealer-query').focus({ preventScroll: true })
  })
}

for (const link of document.querySelectorAll('[data-dialog]')) {
  link.addEventListener('click', event => {
    event.preventDefault()
    document.getElementById(link.dataset.dialog).showModal()
  })
}
for (const dialog of document.querySelectorAll('.pitch-dialog')) {
  dialog.querySelector('[data-close-dialog]').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect()
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close()
    }
  })
}
