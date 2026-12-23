// js/app.js
// Homepage initialization: featured products, categories, and WhatsApp CTAs.

async function initHomePage() {
  const [featured, categories] = await Promise.all([
    getFeaturedProducts(),
    getCategories()
  ]);

  const featuredGrid = document.getElementById('featured-products-grid');
  if (featuredGrid) {
    featuredGrid.innerHTML = featured.map(productCardHTML).join('');
  }

  const categoryGrid = document.getElementById('category-grid');
  if (categoryGrid) {
    categoryGrid.innerHTML = categories.map(cat => `
      <a href="/shop?category=${cat.id}" class="category-card">
        <div>
          <h3>${cat.name}</h3>
          <p>${cat.description || 'Explore authentic Kolhapuri flavours.'}</p>
        </div>
        <span class="link-arrow">Browse Range &rarr;</span>
      </a>
    `).join('');
  }

  const generalMsg = `Hello ${BUSINESS.name}! I would like to explore your chutneys and masalas and place an order.`;
  const waLink = buildWhatsAppLink(generalMsg);

  const heroBtn = document.getElementById('hero-whatsapp-btn');
  if (heroBtn) {
    heroBtn.href = waLink;
    heroBtn.target = '_blank';
    heroBtn.rel = 'noopener';
  }

  const ctaBtn = document.getElementById('cta-whatsapp-btn');
  if (ctaBtn) {
    ctaBtn.href = waLink;
    ctaBtn.target = '_blank';
    ctaBtn.rel = 'noopener';
  }

  initLiveAdShowcase();
}

function initLiveAdShowcase() {
  const stages = document.querySelectorAll('.live-ad-stage');
  stages.forEach(stage => {
    const slides = Array.from(stage.querySelectorAll('.live-ad-slide'));
    if (slides.length === 0) return;

    let currentIndex = 0;
    let isPaused = false;
    const intervalMs = parseInt(stage.dataset.interval || '3800', 10);

    function showSlide(index) {
      currentIndex = (index + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('active', i === currentIndex));
    }

    slides.forEach(slide => {
      slide.addEventListener('click', () => {
        const img = slide.querySelector('img');
        if (img) openBannerLightbox(img.src, img.alt || 'Uday Masale Advertisement');
      });
    });

    stage.addEventListener('mouseenter', () => { isPaused = true; });
    stage.addEventListener('mouseleave', () => { isPaused = false; });

    showSlide(0);
    setInterval(() => {
      if (!isPaused) showSlide(currentIndex + 1);
    }, intervalMs);
  });
}

document.addEventListener('DOMContentLoaded', initHomePage);
