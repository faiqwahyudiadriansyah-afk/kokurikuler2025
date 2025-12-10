// script.js — interaksi: theme toggle, search filter, gallery modal, scroll reveal, to-top

// ---- helper: DOM ready ----
document.addEventListener('DOMContentLoaded', () => {
  // set current year in footer
  document.getElementById('year').textContent = new Date().getFullYear();

  // elements
  const themeToggle = document.getElementById('themeToggle');
  const searchInput  = document.getElementById('search');
  const sections    = Array.from(document.querySelectorAll('.section'));
  const galleryGrid = document.getElementById('galleryGrid');
  const modal       = document.getElementById('imgModal');
  const modalImg    = document.getElementById('modalImage');
  const modalCap    = document.getElementById('modalCaption');
  const modalClose  = document.querySelector('.modal-close');
  const toTopBtn    = document.getElementById('toTop');
  const menuToggle  = document.getElementById('menuToggle');
  const mainNav     = document.getElementById('mainNav');

  // ---- theme (dark / light) with localStorage persistence ----
  const THEME_KEY = 'jt_theme_pref';
  const saved = localStorage.getItem(THEME_KEY);
  if(saved === 'dark') document.documentElement.classList.add('dark');

  function updateThemeButton(){
    const isDark = document.documentElement.classList.contains('dark');
    themeToggle.textContent = isDark ? '🌙' : '🌞';
    themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
  }
  updateThemeButton();

  themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    updateThemeButton();
  });

  // ---- mobile menu toggle ----
  menuToggle?.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    mainNav.classList.toggle('open');
  });

  // ---- smooth scroll for nav links ----
  document.querySelectorAll('.main-nav a').forEach(a => {
    a.addEventListener('click', ev => {
      ev.preventDefault();
      const id = a.getAttribute('href');
      document.querySelector(id).scrollIntoView({behavior: 'smooth', block: 'start'});
      // close mobile nav if open
      if(mainNav.classList.contains('open')) {
        mainNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // ---- search: filter sections by data-tags or text ----
  function matchSection(query, sec) {
    const tags = sec.dataset.tags || '';
    const text = sec.textContent || '';
    const q = query.trim().toLowerCase();
    return q === '' || tags.toLowerCase().includes(q) || text.toLowerCase().includes(q);
  }

  searchInput.addEventListener('input', () => {
    const q = searchInput.value;
    sections.forEach(sec => {
      if (matchSection(q, sec)) {
        sec.style.display = '';
      } else {
        sec.style.display = 'none';
      }
    });
  });

  // ---- gallery modal ----
  galleryGrid?.addEventListener('click', (ev) => {
    const img = ev.target.closest('img');
    if(!img) return;
    const src = img.src.replace(/\/\d+x\d+\//, '/1200x800/'); // try to show larger if using source.unsplash
    modalImg.src = src;
    modalImg.alt = img.alt || '';
    modalCap.textContent = img.dataset.caption || img.alt || '';
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
  });

  modalClose?.addEventListener('click', () => {
    closeModal();
  });
  modal.addEventListener('click', (e) => {
    if(e.target === modal) closeModal();
  });
  function closeModal(){
    modal.style.display = 'none';
    modalImg.src = '';
    modal.setAttribute('aria-hidden', 'true');
  }

  // ---- scroll reveal for .fade ----
  const faders = document.querySelectorAll('.fade');
  const revealOnScroll = () => {
    const windowH = window.innerHeight;
    faders.forEach(el => {
      const rect = el.getBoundingClientRect();
      if(rect.top < windowH - 80) el.classList.add('show');
    });
  };
  window.addEventListener('scroll', revealOnScroll);
  revealOnScroll();

  // ---- back to top button ----
  window.addEventListener('scroll', () => {
    if(window.scrollY > 400) toTopBtn.style.display = 'block';
    else toTopBtn.style.display = 'none';
  });
  toTopBtn.addEventListener('click', () => {
    window.scrollTo({top:0, behavior:'smooth'});
  });

  // ---- keyboard accessibility: Esc to close modal, T to toggle theme ----
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && modal.style.display === 'flex') closeModal();
    if(e.key.toLowerCase() === 't') themeToggle.click();
  });

  // small enhancement: if user prefers dark scheme and no saved pref, apply it
  if(!saved && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches){
    document.documentElement.classList.add('dark');
    updateThemeButton();
  }
});
