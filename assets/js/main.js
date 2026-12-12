/**
 * Hair Creations by Bruce — Interactive Client Scripts
 * Handles mobile menu drawer, gallery/pricing filtering, and appointment request helper.
 */
document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Navigation Toggle
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mainNav = document.getElementById('main-nav');
  if (menuBtn && mainNav) {
    menuBtn.addEventListener('click', () => {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      mainNav.classList.toggle('is-open', !expanded);
    });

    document.addEventListener('click', event => {
      if (mainNav.classList.contains('is-open') && !menuBtn.contains(event.target)) {
        mainNav.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mainNav.classList.contains('is-open')) {
        menuBtn.setAttribute('aria-expanded', 'false');
        mainNav.classList.remove('is-open');
        menuBtn.focus();
      }
    });
  }

  // 2. Category Filtering (Gallery & Services/Pricing)
  const filterButtons = document.querySelectorAll('[data-filter-btn]');
  const filterItems = document.querySelectorAll('[data-filter-category]');
  if (filterButtons.length > 0 && filterItems.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-filter-btn');
        filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        filterItems.forEach((item) => {
          const cats = (item.getAttribute('data-filter-category') || '').split(' ');
          if (target === 'all' || cats.includes(target)) {
            item.hidden = false;
          } else {
            item.hidden = true;
          }
        });
      });
    });
  }

  // Keep previous/next within the selected collection.
  const viewer = document.getElementById('look-viewer');
  if (viewer?.showModal) {
    const links = [...document.querySelectorAll('.lookbook .photo-frame')];
    const [close, previous, next] = viewer.querySelectorAll('button');
    const photo = viewer.querySelector('img');
    const caption = viewer.querySelector('#look-title');
    let collection, index;
    function showLook(offset) {
      index = (index + offset + collection.length) % collection.length;
      const link = collection[index];
      photo.src = link.href;
      photo.alt = link.querySelector('img').alt;
      caption.textContent = photo.alt;
      previous.hidden = next.hidden = collection.length < 2;
    }
    links.forEach(link => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      collection = links.filter(item => !item.closest('figure').hidden);
      index = collection.indexOf(link);
      showLook(0);
      viewer.showModal();
    }));
    close.addEventListener('click', () => viewer.close());
    previous.addEventListener('click', () => showLook(-1));
    next.addEventListener('click', () => showLook(1));
    viewer.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') showLook(-1);
      if (event.key === 'ArrowRight') showLook(1);
    });
  }

  // The client reviews and sends the draft in their own mail app.
  const bookingForm = document.getElementById('appointment-request-form');
  if (bookingForm) {
    bookingForm.hidden = false;
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(bookingForm);
      const name = formData.get('clientName') || '';
      const phone = formData.get('clientPhone') || '';
      const service = formData.get('serviceType') || 'General Hair Consultation';
      const locationType = formData.get('visitType') || 'In-Studio (McLean House Suite 106)';
      const preferredDay = formData.get('preferredDay') || 'Flexible (Mon-Sat, 6am-3pm)';
      const notes = formData.get('notes') || '';

      const subject = encodeURIComponent(`Appointment Request: ${service} — ${name}`);
      const body = encodeURIComponent(
        `Hi Bruce,\n\nI would like to request an appointment at Hair Creations by Bruce.\n\n` +
        `• Name: ${name}\n` +
        `• Phone: ${phone}\n` +
        `• Requested Service: ${service}\n` +
        `• Visit Type: ${locationType}\n` +
        `• Preferred Day/Time (Mon–Sat 6am–3pm): ${preferredDay}\n` +
        `• Additional Notes: ${notes || 'None'}\n\n` +
        `Thank you!`
      );

      const statusBox = document.getElementById('booking-form-status');
      if (statusBox) {
        statusBox.hidden = false;
        statusBox.innerHTML = `
          <strong>Send the draft in your email app.</strong> If it didn’t open, email Bruce at <a href="mailto:Sambru703@aol.com">Sambru703@aol.com</a>.
          For the fastest response, you can also call or text Bruce directly at <a href="tel:+15712133667">(571) 213-3667</a>.
        `;
      }
      window.location.href = `mailto:Sambru703@aol.com?subject=${subject}&body=${body}`;
    });
  }
});
