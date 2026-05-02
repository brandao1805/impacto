/* ============================================================
   IMPACTO DISTRIBUIDORA — script.js
   Interações: menu mobile, scroll suave, reveal animado,
               destaque de nav ativo, ano no rodapé.
   ============================================================ */

'use strict';

/* ─── UTILITÁRIOS ─────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ─── MENU MOBILE ─────────────────────────────────────────── */
(function initMobileMenu() {
  const hamburger  = $('#hamburger');
  const mobileNav  = $('#mobileNav');
  const mobileLinks = $$('.mobile-nav__link', mobileNav);

  if (!hamburger || !mobileNav) return;

  function openMenu() {
    hamburger.classList.add('open');
    mobileNav.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileNav.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    hamburger.classList.remove('open');
    mobileNav.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileNav.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    hamburger.classList.contains('open') ? closeMenu() : openMenu();
  });

  // Fechar ao clicar num link
  mobileLinks.forEach(link => link.addEventListener('click', closeMenu));

  // Fechar ao clicar fora do menu
  document.addEventListener('click', e => {
    if (mobileNav.classList.contains('open') &&
        !mobileNav.contains(e.target) &&
        !hamburger.contains(e.target)) {
      closeMenu();
    }
  });

  // Fechar ao pressionar Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });
})();

/* ─── SCROLL: header compacto e nav ativo ─────────────────── */
(function initScrollBehavior() {
  const header   = $('#header');
  const sections = $$('section[id]');
  const navLinks = $$('.nav__link');

  if (!header) return;

  let ticking = false;

  function onScroll() {
    if (ticking) return;
    requestAnimationFrame(() => {
      const scrollY = window.scrollY;

      // Header compacto com scrolled class
      scrollY > 40
        ? header.classList.add('scrolled')
        : header.classList.remove('scrolled');

      // Destaque do link ativo
      let currentId = '';
      sections.forEach(section => {
        const top    = section.offsetTop - 120;
        const bottom = top + section.offsetHeight;
        if (scrollY >= top && scrollY < bottom) {
          currentId = section.id;
        }
      });

      navLinks.forEach(link => {
        const href = link.getAttribute('href').replace('#', '');
        link.classList.toggle('active', href === currentId);
      });

      ticking = false;
    });
    ticking = true;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run on load
})();

/* ─── SCROLL SUAVE para links internos ───────────────────── */
(function initSmoothScroll() {
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const targetId = link.getAttribute('href');
    if (targetId === '#') return;

    const target = $(targetId);
    if (!target) return;

    e.preventDefault();

    const headerH = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--header-h') || '80',
      10
    );

    window.scrollTo({
      top: target.offsetTop - headerH,
      behavior: 'smooth'
    });
  });
})();

/* ─── REVEAL ON SCROLL (IntersectionObserver) ────────────── */
(function initReveal() {
  const elements = $$('.reveal');

  if (!elements.length) return;

  // Se o browser não suporta IntersectionObserver, mostra tudo
  if (!('IntersectionObserver' in window)) {
    elements.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); // anima apenas uma vez
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach(el => observer.observe(el));
})();

/* ─── ANO AUTOMÁTICO NO RODAPÉ ───────────────────────────── */
(function initYear() {
  const el = $('#year');
  if (el) el.textContent = new Date().getFullYear();
})();

/* ─── BOTÃO WHATSAPP FLUTUANTE: aparece após scroll ─────── */
(function initFloatingWhatsapp() {
  const btn = $('#whatsappFloat');
  if (!btn) return;

  // Começa oculto
  btn.style.opacity   = '0';
  btn.style.transform = 'scale(0.8)';
  btn.style.transition = 'opacity .4s ease, transform .4s ease';

  let visible = false;

  window.addEventListener('scroll', () => {
    const shouldShow = window.scrollY > 300;
    if (shouldShow && !visible) {
      btn.style.opacity   = '1';
      btn.style.transform = 'scale(1)';
      visible = true;
    } else if (!shouldShow && visible) {
      btn.style.opacity   = '0';
      btn.style.transform = 'scale(0.8)';
      visible = false;
    }
  }, { passive: true });
})();

/* ─── HOVER em cards de produto: leve parallax no ícone ─── */
(function initCardTilt() {
  const cards = $$('.product-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 10;
      const y = ((e.clientY - rect.top)  / rect.height - 0.5) * 10;
      card.style.transform = `translateY(-8px) rotateX(${-y * 0.4}deg) rotateY(${x * 0.4}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ─── COUNTER ANIMATION para stats ───────────────────────── */
(function initCounters() {
  // Nesta versão os stats usam texto, não números puros
  // Deixado como hook para futuras customizações
})();

/* ─── ABAS DE PRODUTOS ───────────────────────────────────── */
(function initAbas() {
  const btns     = document.querySelectorAll('.aba-btn');
  const contents = document.querySelectorAll('.aba-content');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.aba;

      // Atualiza botões
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Atualiza painéis
      contents.forEach(c => c.classList.remove('active'));
      const panel = document.getElementById('aba-' + target);
      if (panel) panel.classList.add('active');
    });
  });
})();
