// js/contact.js
// Populates business contact details, social links, and Google Maps embed on contact.html.

function initContactPage() {
  document.getElementById('contact-business-name').textContent = BUSINESS.name;
  document.getElementById('contact-business-tagline').textContent = BUSINESS.tagline;
  document.getElementById('contact-phone-link').href = `tel:${BUSINESS.phone}`;
  document.getElementById('contact-whatsapp-link').href = buildWhatsAppLink(`Hello ${BUSINESS.name}! I would like to get in touch.`);
  document.getElementById('contact-email-link').href = `mailto:${BUSINESS.email}`;
  document.getElementById('contact-city-state').textContent = BUSINESS.address;
  document.getElementById('contact-maps-link').href = BUSINESS.mapsUrl;
  document.getElementById('contact-hours-detail').textContent = BUSINESS.hours;

  const socialWrap = document.getElementById('contact-social-links');
  const socialLinks = [];
  if (BUSINESS.social.instagram) {
    socialLinks.push(`<a href="${BUSINESS.social.instagram}" target="_blank" rel="noopener" class="contact-action-link">Instagram</a>`);
  }
  if (BUSINESS.social.facebook) {
    socialLinks.push(`<a href="${BUSINESS.social.facebook}" target="_blank" rel="noopener" class="contact-action-link">Facebook</a>`);
  }
  socialWrap.innerHTML = socialLinks.join('');

  const mapEmbed = document.getElementById('contact-map-embed');
  if (mapEmbed) {
    mapEmbed.innerHTML = `
      <iframe
        title="${BUSINESS.name} Location Map"
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"
        src="https://maps.google.com/maps?q=${BUSINESS.mapEmbedLat},${BUSINESS.mapEmbedLng}&z=16&output=embed">
      </iframe>
    `;
  }
}

document.addEventListener('DOMContentLoaded', initContactPage);
