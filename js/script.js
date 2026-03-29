/* =========================================
   CIRRUS CLOUDS VENTURES — Main JS
   ========================================= */

// --- Navbar scroll effect ---
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// --- Active nav link on scroll ---
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => link.classList.remove('active'));
      const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => observer.observe(s));

// --- Mobile hamburger menu ---
const hamburger = document.getElementById('hamburger');
const navLinksEl = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  navLinksEl.classList.toggle('open');
  // Animate hamburger to X
  hamburger.classList.toggle('active');
});

// Close menu when a link is clicked
navLinksEl.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinksEl.classList.remove('open');
    hamburger.classList.remove('active');
  });
});

// --- Scroll fade-in animations ---
const fadeEls = document.querySelectorAll(
  '.service-card, .about-content, .about-visual, .client-tag, .client-photo-card, .office-card, .contact-form, .linkedin-card, .linkedin-text'
);
fadeEls.forEach(el => el.classList.add('fade-in'));

const fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger cards in the same parent
      const siblings = Array.from(entry.target.parentElement.children);
      const delay = siblings.indexOf(entry.target) * 80;
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, delay);
      fadeObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

fadeEls.forEach(el => fadeObserver.observe(el));

// --- Supabase setup ---
const SUPABASE_URL  = 'https://frjvdmkezrvzeokmrlpn.supabase.co';
const SUPABASE_KEY  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZyanZkbWtlenJ2emVva21ybHBuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3MTYzMDMsImV4cCI6MjA5MDI5MjMwM30.F6fEAVec_WwSugPLa-7uaHe3b0tg5KuEJd2BtN-sjDQ';
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// --- Contact form → Supabase ---
const form = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending…';

  const payload = {
    name:     form.name.value.trim(),
    email:    form.email.value.trim(),
    company:  form.company.value.trim() || null,
    interest: form.interest.value || null,
    message:  form.message.value.trim()
  };

  const { error } = await db.from('contact_submissions').insert([payload]);

  if (error) {
    // Fallback to mailto if Supabase fails
    const subject = encodeURIComponent(`Inquiry from ${payload.name}`);
    const body    = encodeURIComponent(
      `Name: ${payload.name}\nEmail: ${payload.email}${payload.company ? '\nCompany: ' + payload.company : ''}${payload.interest ? '\nInterest: ' + payload.interest : ''}\n\nMessage:\n${payload.message}`
    );
    window.location.href = `mailto:benzakenyoni@gmail.com?subject=${subject}&body=${body}`;
  } else {
    formSuccess.style.display = 'flex';
    form.reset();
  }

  submitBtn.disabled = false;
  submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
});

// --- Smooth scroll for all anchor links ---
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// --- Number counter animation for hero stats ---
function animateCounter(el, target) {
  let start = 0;
  const duration = 1200;
  const step = target / (duration / 16);
  const suffix = el.dataset.suffix || '';
  const timer = setInterval(() => {
    start += step;
    if (start >= target) {
      el.textContent = target + suffix;
      clearInterval(timer);
    } else {
      el.textContent = Math.floor(start) + suffix;
    }
  }, 16);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      document.querySelectorAll('.stat-number').forEach(el => {
        const text = el.textContent;
        const num  = parseInt(text);
        const suffix = text.replace(String(num), '');
        el.dataset.suffix = suffix;
        animateCounter(el, num);
      });
      statsObserver.disconnect();
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);
