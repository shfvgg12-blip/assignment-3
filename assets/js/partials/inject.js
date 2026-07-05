import { htmlToFragment, cloneTemplate } from '../template-utils.js';
import { getSiteData } from '../site-data.js';
import { getFooterHtml } from './footer.js';
import { getHeaderTopHtml } from './header.js';
import { getAuthModalHtml } from './auth-modal.js';
import { getMessagesButtonHtml } from './messages-button.js';

// Initialize all partials
async function initPartials() {
  // Set page title and populate data attributes from JSON
  const data = await getSiteData();
  if (data) {
    // Set page title
    if (data.pageTitles) {
      const isProduct = document.body.classList.contains('product-page');
      const title = isProduct ? data.pageTitles.product : data.pageTitles.home;
      if (title) document.title = title;
    }
    
    // Populate data-json-alt attributes
    if (data.productPage) {
      document.querySelectorAll('[data-json-alt]').forEach(el => {
        const key = el.dataset.jsonAlt;
        const value = key.split('.').reduce((obj, k) => obj?.[k], data);
        if (value) el.alt = value;
      });
    }

    // Populate all data-json text content
    document.querySelectorAll('[data-json]').forEach(el => {
      const key = el.dataset.json; // e.g., "labels.home.flashSale"
      const value = key.split('.').reduce((obj, k) => obj?.[k], data);
      if (value) el.textContent = value;
    });
  }

  const authMount = document.getElementById('auth-modal-mount');
  if (authMount) {
    const html = await getAuthModalHtml();
    const fragment = htmlToFragment(html);
    authMount.appendChild(fragment);
  }

  const msgMount = document.getElementById('messages-button-mount');
  if (msgMount) {
    const html = await getMessagesButtonHtml();
    const fragment = htmlToFragment(html);
    msgMount.appendChild(fragment);
  }

  const footerMount = document.getElementById('footer-mount');
  if (footerMount) {
    const includeThird = document.body.classList.contains('home-page');
    const html = await getFooterHtml(includeThird);
    const fragment = htmlToFragment(html);
    footerMount.appendChild(fragment);
  }

  const headerMount = document.getElementById('header-top-mount');
  if (headerMount) {
    const isProduct = document.body.classList.contains('product-page');
    const html = await getHeaderTopHtml(isProduct);
    const fragment = htmlToFragment(html);
    headerMount.appendChild(fragment);

    const burger = headerMount.querySelector('.head-top-burger');
    const headTop = headerMount.querySelector('.head-top');
    if (burger && headTop) {
      burger.addEventListener('click', () => {
        const open = headTop.classList.toggle('head-top-open');
        burger.setAttribute('aria-expanded', String(open));
      });
    }
  }
}

// Data-driven partials (categories, hero sidebar, sale banner, mega menu)
function initDataDrivenPartials() {
  const categoryMount = document.getElementById('category-list-mount');
  const sidebarMount = document.getElementById('hero-sidebar-mount');
  const bannerMount = document.getElementById('sale-banner-mount');

  if (categoryMount || sidebarMount || bannerMount) {
    getSiteData().then((data) => {
      if (!data) return;

      // Categories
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

      // Hero sidebar
      if (sidebarMount && data.heroSidebar) {
        const s = data.heroSidebar;
        const fragment = cloneTemplate('template-hero-sidebar');
        const logo = fragment.querySelector('.common-img.logo img');
        if (logo) { logo.src = s.logo; logo.alt = s.logoAlt || 'Daraz'; }
        const title = fragment.querySelector('.title.two-line-clamp');
        if (title) title.textContent = s.title;
        const star = fragment.querySelector('.common-img.star img');
        if (star) star.src = s.starIcon;
        const rated = fragment.querySelector('.rated-txt');
        if (rated) rated.textContent = s.ratedText;
        const enjoy = fragment.querySelector('.enjoy-tips.two-line-clamp');
        if (enjoy) enjoy.textContent = s.enjoyTips;
        const featureContainer = fragment.querySelector('.free-voucher-icons');
        if (featureContainer && Array.isArray(s.features)) {
          s.features.forEach((f) => {
            const fFrag = cloneTemplate('template-hero-sidebar-feature');
            const fImg = fFrag.querySelector('img');
            if (fImg) { fImg.src = f.icon; fImg.alt = f.alt || ''; }
            const fText = fFrag.querySelector('.txt.two-line-clamp');
            if (fText) fText.textContent = f.text;
            featureContainer.appendChild(fFrag);
          });
        }
        const qrImg = fragment.querySelector('.qr-code-image img');
        if (qrImg) { qrImg.src = s.qrCode; qrImg.alt = s.qrAlt || 'QR Code'; }
        const downloadTips = fragment.querySelector('.download-tips.two-line-clamp');
        if (downloadTips) downloadTips.textContent = s.downloadTips;
        sidebarMount.appendChild(fragment);
      }

      // Sale banner
      if (bannerMount && data.saleBanner) {
        const b = data.saleBanner;
        const fragment = cloneTemplate('template-sale-banner');
        const img = fragment.querySelector('img');
        if (img) { img.src = b.src; img.alt = b.alt; }
        bannerMount.appendChild(fragment);
      }
    });
  }

  // Mega menu (only on product page where the mount exists)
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

// Initialize
initPartials();
initDataDrivenPartials();