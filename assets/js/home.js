import Swiper from 'https://cdn.jsdelivr.net/npm/swiper@12/swiper-bundle.min.mjs';
import { getProductsData } from './utils.js';
import { getSiteData } from './site-data.js';
import { cloneTemplate, setSrc, setText } from './template-utils.js';
import { renderHomepageProducts, renderFlashSaleProducts } from './homepage-grid.js';
import { initCategoriesDropdown } from './site-chrome.js';

function injectHeroSlides(slides) {
  const wrapper = document.querySelector('.hero-swiper .swiper-wrapper');
  if (!wrapper || !slides) return;

  slides.forEach((slide) => {
    const fragment = cloneTemplate('template-hero-slide');
    setSrc(fragment, 'img', `https://img.lazcdn.com/us/domino/${slide.src}`);
    const img = fragment.querySelector('img');
    if (img) img.alt = slide.alt;
    wrapper.appendChild(fragment);
  });
}

function initLiftNav() {
  const liftNav = document.getElementById('lift-nav');
  if (!liftNav) return;

  const scrollContainer = document.getElementById('main-scroll') || window;
  function getScrollY() {
    return scrollContainer === window ? window.scrollY : scrollContainer.scrollTop;
  }
  function scrollTo(y) {
    scrollContainer.scrollTo({ top: y, behavior: 'smooth' });
  }

  const scrollToTopBox = liftNav.querySelector('.scroll-to-top-box');
  const categoriesIcon = liftNav.querySelector('[icon-id="hp-categories"]');
  const justForYouIcon = liftNav.querySelector('[icon-id="hp-just-for-you"]');
  const fsIcon = liftNav.querySelector('[icon-id="hp-flash-sale"]');
  const categoriesBox = categoriesIcon?.closest('.lift-nav-box');
  const justForYouBox = justForYouIcon?.closest('.lift-nav-box');
  const fsBox = fsIcon?.closest('.lift-nav-box');

  scrollContainer.addEventListener('scroll', function () {
    const show = getScrollY() > 100;
    liftNav.classList.toggle('show', show);
    if (scrollToTopBox) scrollToTopBox.classList.toggle('show', show);
  });

  if (scrollToTopBox) {
    scrollToTopBox.addEventListener('click', function () {
      scrollTo(0);
    });
  }

  if (!categoriesIcon || !justForYouIcon || !fsIcon) return;

  const navItems = [
    { id: 'js_categories', icon: categoriesIcon, box: categoriesBox },
    { id: 'js_justForYou', icon: justForYouIcon, box: justForYouBox },
    { id: 'js_flashSale', icon: fsIcon, box: fsBox },
  ];

  const header = document.querySelector('.head');
  const headerHeight = header ? header.offsetHeight : 0;

  navItems.forEach(function (item) {
    if (!item.box) return;
    item.box.addEventListener('click', function () {
      const section = document.getElementById(item.id);
      if (!section) return;
      const sectionTop = section.getBoundingClientRect().top + getScrollY() - headerHeight;
      scrollTo(sectionTop);
    });
  });

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navItems.forEach(function (item) {
          if (item.icon) item.icon.classList.remove('active');
        });
        const active = navItems.find(function (n) {
          return n.id === entry.target.id;
        });
        if (active && active.icon) active.icon.classList.add('active');
      });
    },
    { root: null, rootMargin: '-50% 0px -50% 0px', threshold: 0 },
  );

  navItems.forEach(function (item) {
    const section = document.getElementById(item.id);
    if (section) observer.observe(section);
  });
}

function init() {
  getProductsData().then(function (d) {
    if (!d) return;
    renderFlashSaleProducts(d.products);
    renderHomepageProducts(d.products);
  });

  getSiteData().then(function (d) {
    if (d && d.heroSlides) {
      injectHeroSlides(d.heroSlides);
    }

    new Swiper('.hero-swiper', {
      loop: true,
      speed: 300,
      autoplay: {
        delay: 5000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      },
      pagination: {
        el: '.hero-swiper .swiper-pagination',
        clickable: true,
        type: 'bullets',
      },
      navigation: {
        nextEl: '.hero-swiper .swiper-button-next',
        prevEl: '.hero-swiper .swiper-button-prev',
      },
    });
  });

  initLiftNav();
  initCategoriesDropdown();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
