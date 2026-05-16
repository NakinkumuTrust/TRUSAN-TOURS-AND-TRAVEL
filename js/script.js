/* ============================================
   TRUSAN TOURS & TRAVELS - Main JavaScript
   ============================================ */

/* ---------- Currency Data ---------- */
const currencies = {
  USD: { symbol: '$', rate: 1, label: 'US Dollar' },
  UGX: { symbol: 'USh', rate: 3700, label: 'Ugandan Shilling' },
  KES: { symbol: 'KSh', rate: 130, label: 'Kenyan Shilling' },
  TZS: { symbol: 'TSh', rate: 2500, label: 'Tanzanian Shilling' },
  RWF: { symbol: 'FRw', rate: 1300, label: 'Rwandan Franc' },
  BIF: { symbol: 'FBu', rate: 2800, label: 'Burundian Franc' },
  SSP: { symbol: 'SSP', rate: 450, label: 'South Sudanese Pound' }
};

let selectedCurrency = 'UGX';
let currentLightboxIndex = 0;

/* ---------- DOM Ready ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initHeaderScroll();
  initFadeIn();
  initCurrencySelector();
  initBookingForm();
  initContactForm();
  initTourFiltering();
  initLightbox();
  initTestimonialSlider();
  initSavedBookings();
});

/* ---------- Mobile Navigation ---------- */
function initNavigation() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    nav.classList.toggle('open');
  });

  document.querySelectorAll('.nav a').forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('active');
      nav.classList.remove('open');
    });
  });
}

/* ---------- Header Scroll Effect ---------- */
function initHeaderScroll() {
  const header = document.querySelector('.header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
  });
}

/* ---------- Scroll Fade-in Animations ---------- */
function initFadeIn() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

/* ---------- Currency Selector ---------- */
function initCurrencySelector() {
  const currencyBtns = document.querySelectorAll('.currency-btn');
  if (!currencyBtns.length) return;
  const saved = localStorage.getItem('sha_currency');
  if (saved && currencies[saved]) {
    selectedCurrency = saved;
    currencyBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.currency === selectedCurrency);
    });
    updatePrices();
  }

  currencyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currencyBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedCurrency = btn.dataset.currency;
      localStorage.setItem('sha_currency', selectedCurrency);
      updatePrices();
    });
  });
}

function updatePrices() {
  const cur = currencies[selectedCurrency];
  document.querySelectorAll('[data-price-usd]').forEach(el => {
    const usdPrice = parseFloat(el.dataset.priceUsd);
    const converted = (usdPrice / currencies.USD.rate) * cur.rate;
    const formatted = converted >= 1000 ? Math.round(converted).toLocaleString() : converted.toFixed(2);
    el.textContent = `${cur.symbol} ${formatted}`;
  });
}

/* ---------- Booking Form ---------- */
function initBookingForm() {
  const form = document.getElementById('bookingForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    const fields = [
      { id: 'bookName', msg: 'Please enter your full name' },
      { id: 'bookEmail', msg: 'Please enter a valid email address' },
      { id: 'bookPhone', msg: 'Please enter your phone number' },
      { id: 'bookDate', msg: 'Please select a travel date' },
      { id: 'bookGuests', msg: 'Please select number of guests' }
    ];

    fields.forEach(f => {
      const input = document.getElementById(f.id);
      const group = input.closest('.form-group');
      const error = group.querySelector('.error');
      const val = input.value.trim();

      if (!val) {
        group.classList.add('error');
        if (error) error.textContent = f.msg;
        valid = false;
      } else if (f.id === 'bookEmail' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        group.classList.add('error');
        if (error) error.textContent = 'Please enter a valid email address';
        valid = false;
      } else {
        group.classList.remove('error');
      }

      input.addEventListener('input', () => {
        if (input.value.trim()) {
          const g = input.closest('.form-group');
          g.classList.remove('error');
        }
      });
    });

    if (!valid) return;

    const booking = {
      id: Date.now(),
      tour: document.getElementById('bookingTourName')?.textContent || 'Safari Tour',
      name: document.getElementById('bookName').value.trim(),
      email: document.getElementById('bookEmail').value.trim(),
      phone: document.getElementById('bookPhone').value.trim(),
      date: document.getElementById('bookDate').value,
      guests: document.getElementById('bookGuests').value,
      currency: selectedCurrency,
      total: document.getElementById('bookingTotalDisplay')?.textContent || '',
      timestamp: new Date().toISOString()
    };

    saveBooking(booking);
    alert(`Thank you ${booking.name}! Your booking has been received. We'll contact you at ${booking.email} within 24 hours.`);
    form.reset();
    updateBookingTotal();
  });

  const bookGuests = document.getElementById('bookGuests');
  const bookDate = document.getElementById('bookDate');
  if (bookDate) bookDate.min = new Date().toISOString().split('T')[0];
  if (bookGuests) bookGuests.addEventListener('change', updateBookingTotal);

  updateBookingTotal();
}

function updateBookingTotal() {
  const basePriceEl = document.getElementById('bookingBasePrice');
  const totalDisplay = document.getElementById('bookingTotalDisplay');
  const guestsEl = document.getElementById('bookGuests');
  if (!basePriceEl || !totalDisplay) return;

  const baseUsd = parseFloat(basePriceEl.dataset.priceUsd || basePriceEl.dataset.basePrice || 0);
  const guests = parseInt(guestsEl?.value || 1);
  const totalUsd = baseUsd * guests;
  const cur = currencies[selectedCurrency];
  const converted = (totalUsd / currencies.USD.rate) * cur.rate;
  const formatted = converted >= 1000 ? Math.round(converted).toLocaleString() : converted.toFixed(2);
  totalDisplay.textContent = `${cur.symbol} ${formatted}`;
}

function saveBooking(booking) {
  let bookings = JSON.parse(localStorage.getItem('sha_bookings') || '[]');
  bookings.push(booking);
  localStorage.setItem('sha_bookings', JSON.stringify(bookings));
}

/* ---------- Saved Bookings Display ---------- */
function initSavedBookings() {
  const container = document.getElementById('savedBookings');
  if (!container) return;
  const bookings = JSON.parse(localStorage.getItem('sha_bookings') || '[]');
  if (!bookings.length) {
    container.innerHTML = '<p class="text-muted">No past bookings found.</p>';
    return;
  }
  container.innerHTML = bookings.reverse().map(b => `
    <div class="review-card">
      <div class="review-header"><h4>${b.tour}</h4><span>${new Date(b.timestamp).toLocaleDateString()}</span></div>
      <p><strong>${b.name}</strong> &middot; ${b.guests} guest(s) &middot; ${b.date} &middot; ${b.total}</p>
    </div>
  `).join('');
}

/* ---------- Contact Form ---------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    const fields = [
      { id: 'contactName', msg: 'Please enter your name' },
      { id: 'contactEmail', msg: 'Please enter a valid email address' },
      { id: 'contactSubject', msg: 'Please enter a subject' },
      { id: 'contactMessage', msg: 'Please enter your message' }
    ];

    fields.forEach(f => {
      const input = document.getElementById(f.id);
      const group = input.closest('.form-group');
      const error = group.querySelector('.error');
      const val = input.value.trim();

      if (!val) {
        group.classList.add('error');
        if (error) error.textContent = f.msg;
        valid = false;
      } else if (f.id === 'contactEmail' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        group.classList.add('error');
        if (error) error.textContent = 'Please enter a valid email address';
        valid = false;
      } else {
        group.classList.remove('error');
      }

      input.addEventListener('input', () => {
        if (input.value.trim()) {
          input.closest('.form-group').classList.remove('error');
        }
      });
    });

    if (!valid) return;

    const successMsg = document.querySelector('.success-message');
    if (successMsg) {
      successMsg.style.display = 'block';
      setTimeout(() => { successMsg.style.display = 'none'; }, 5000);
    } else {
      alert('Thank you for your message! We will get back to you soon.');
    }
    form.reset();
  });
}

/* ---------- Tour Filtering ---------- */
function initTourFiltering() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.tour-card');
  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter || 'all';

      cards.forEach(card => {
        const category = card.dataset.category || '';
        if (filter === 'all' || category === filter) {
          card.style.display = '';
          card.style.opacity = '0';
          setTimeout(() => { card.style.opacity = '1'; }, 50);
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ---------- Lightbox Gallery ---------- */
function initLightbox() {
  const lightbox = document.querySelector('.lightbox');
  const lightboxImg = lightbox?.querySelector('img');
  const closeBtn = lightbox?.querySelector('.lightbox-close');
  const prevBtn = lightbox?.querySelector('.lightbox-prev');
  const nextBtn = lightbox?.querySelector('.lightbox-next');
  if (!lightbox) return;

  let images = [];

  function openLightbox(index) {
    if (!images.length) return;
    currentLightboxIndex = index;
    lightboxImg.src = images[currentLightboxIndex];
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  document.querySelectorAll('.gallery-item img, .sub-img img, [data-lightbox]').forEach(el => {
    el.addEventListener('click', () => {
      const parent = el.closest('.tour-detail-gallery');
      if (parent) {
        images = Array.from(parent.querySelectorAll('.sub-img img, .main-img img')).map(i => i.src);
      } else {
        images = Array.from(document.querySelectorAll('.gallery-item img')).map(i => i.src);
      }
      const idx = images.indexOf(el.src);
      openLightbox(idx >= 0 ? idx : 0);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => navigateLightbox(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => navigateLightbox(1));

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
    if (e.key === 'ArrowRight') navigateLightbox(1);
  });

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  function navigateLightbox(dir) {
    if (!images.length) return;
    currentLightboxIndex = (currentLightboxIndex + dir + images.length) % images.length;
    lightboxImg.src = images[currentLightboxIndex];
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }
}

/* ---------- Testimonial Slider ---------- */
function initTestimonialSlider() {
  const slider = document.querySelector('.testimonial-slider');
  const dots = document.querySelectorAll('.slider-dot');
  if (!slider || !dots.length) return;

  let current = 0;
  const total = dots.length;

  function goToSlide(index) {
    current = index;
    slider.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => goToSlide(parseInt(dot.dataset.index)));
  });

  let autoSlide = setInterval(() => goToSlide((current + 1) % total), 5000);

  slider.addEventListener('mouseenter', () => clearInterval(autoSlide));
  slider.addEventListener('mouseleave', () => {
    autoSlide = setInterval(() => goToSlide((current + 1) % total), 5000);
  });
}

/* ---------- Booking totals recalculation on currency change ---------- */
const origUpdatePrices = updatePrices;
updatePrices = function() {
  origUpdatePrices();
  if (typeof updateBookingTotal === 'function') updateBookingTotal();
};
