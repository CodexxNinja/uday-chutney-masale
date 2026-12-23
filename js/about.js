// js/about.js
// Renders the brand product gallery, WhatsApp CTA, and safe scroll-reveal animations on about.html.

function initStoryScrollReveal() {
  const targets = document.querySelectorAll('.reveal-up');
  if (!('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('in-view'));
    return;
  }

  targets.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.95) {
      el.classList.add('reveal-pending');
    } else {
      el.classList.add('in-view');
    }
  });

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('reveal-pending');
        entry.target.classList.add('in-view');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });

  targets.forEach(el => observer.observe(el));

  // Safety fallback: ensure all story sections are visible after 1.2s
  setTimeout(() => {
    targets.forEach(el => {
      el.classList.remove('reveal-pending');
      el.classList.add('in-view');
    });
  }, 1200);
}

async function initAboutPage() {
  initStoryScrollReveal();

  const products = await getAllProducts();
  const gallery = document.getElementById('about-gallery');
  if (gallery) {
    gallery.innerHTML = products.map(p => `
      <a href="/product?id=${p.id}" class="about-gallery-item">
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
        <span>${p.name}</span>
      </a>
    `).join('');
  }

  const waBtn = document.getElementById('about-whatsapp-btn');
  if (waBtn) {
    waBtn.href = buildWhatsAppLink(`Hello ${BUSINESS.name}! I'd like to know more and place an order.`);
    waBtn.target = '_blank';
    waBtn.rel = 'noopener';
  }
}

document.addEventListener('DOMContentLoaded', initAboutPage);
