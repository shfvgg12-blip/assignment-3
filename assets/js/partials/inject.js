import { htmlToFragment, cloneTemplate } from '../template-utils.js';
import { getSiteData } from '../site-data.js';
import { getFooterThirdSectionHtml } from './footer-third-only.js';
import { initAuthModal } from '../auth-modal.js';

async function initPartials() {
  const data = await getSiteData();
  if (data) {
    if (data.pageTitles) {
      const isProduct = document.body.classList.contains('product-page');
      const title = isProduct ? data.pageTitles.product : data.pageTitles.home;
      if (title) document.title = title;
    }
    
    if (data.productPage) {
      document.querySelectorAll('[data-json-alt]').forEach(el => {
        const key = el.dataset.jsonAlt;
        const value = key.split('.').reduce((obj, k) => obj?.[k], data);
        if (value) el.alt = value;
      });
    }

    document.querySelectorAll('[data-json]').forEach(el => {
      const key = el.dataset.json;
      const value = key.split('.').reduce((obj, k) => obj?.[k], data);
      if (value) el.textContent = value;
    });
  }

  // Initialize burger menu handlers
  const burgerTop = document.querySelector('.head-top-burger');
  const burgerMain = document.querySelector('.head-main-burger');
  const headTop = document.querySelector('.head-top');
  
  if (burgerTop && burgerMain && headTop) {
    const toggleMenu = () => {
      const open = headTop.classList.toggle('head-top-open');
      burgerTop.setAttribute('aria-expanded', String(open));
      burgerMain.setAttribute('aria-expanded', String(open));
    };
    
    burgerTop.addEventListener('click', toggleMenu);
    burgerMain.addEventListener('click', toggleMenu);
  }

  // Load footer third section dynamically (homepage only)
  const footerThirdMount = document.getElementById('footer-third-mount');
  if (footerThirdMount) {
    const includeThird = document.body.classList.contains('home-page');
    const html = await getFooterThirdSectionHtml(includeThird);
    if (html) {
      const fragment = htmlToFragment(html);
      footerThirdMount.appendChild(fragment);
    }
  }

  initAuthModal();
}

function initDataDrivenPartials() {
  const categoryMount = document.getElementById('category-list-mount');
  const bannerMount = document.getElementById('sale-banner-mount');

  if (categoryMount || bannerMount) {
    getSiteData().then((data) => {
      if (!data) return;

      if (categoryMount && data.homeCategories) {
        data.homeCategories.forEach((c) => {
          const fragment = cloneTemplate('template-category-item');
          const img = fragment.querySelector('img');
          if (img) img.src = c.src;
          const nameEl = fragment.querySelector('.category-name');
          if (nameEl) nameEl.textContent = c.name;
          categoryMount.appendChild(fragment);
        });
      }

      if (bannerMount && data.saleBanner) {
        const b = data.saleBanner;
        const fragment = cloneTemplate('template-sale-banner');
        const img = fragment.querySelector('img');
        if (img) { img.src = b.src; img.alt = b.alt; }
        bannerMount.appendChild(fragment);
      }
    });
  }

  const megaMenuMount = document.getElementById('mega-menu-mount');
  if (megaMenuMount) {
    getSiteData().then((data) => {
      if (!data || !data.categories) return;
      const ul = document.createElement('ul');
      ul.className = 'site-menu-root';
      data.categories.forEach((cat) => {
        ul.appendChild(buildRootItem(cat));
      });
      megaMenuMount.replaceWith(ul);
    });
  }
}

function buildGrandItem(item) {
  const fragment = cloneTemplate('template-mega-menu-grand');
  const span = fragment.querySelector('span');
  if (span) span.textContent = item.name;
  return fragment;
}

function buildSubItem(item) {
  const fragment = cloneTemplate('template-mega-menu-sub');
  const span = fragment.querySelector('span');
  if (span) span.textContent = item.name;
  if (item.children && item.children.length) {
    const li = fragment.querySelector('li');
    if (li) {
      const ul = document.createElement('ul');
      ul.className = 'site-menu-grand';
      item.children.forEach((child) => {
        ul.appendChild(buildGrandItem(child));
      });
      li.appendChild(ul);
    }
  }
  return fragment;
}

function buildRootItem(item) {
  const fragment = cloneTemplate('template-mega-menu-root');
  const span = fragment.querySelector('.site-menu-root-item-link span');
  if (span) span.textContent = item.name;
  if (item.children && item.children.length) {
    const li = fragment.querySelector('li');
    if (li) {
      const ul = document.createElement('ul');
      ul.className = 'site-menu-sub';
      item.children.forEach((child) => {
        ul.appendChild(buildSubItem(child));
      });
      li.appendChild(ul);
    }
  }
  return fragment;
}

initPartials();
initDataDrivenPartials();
