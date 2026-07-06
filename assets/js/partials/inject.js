import { htmlToFragment, cloneTemplate } from '../template-utils.js';
import { getSiteData } from '../site-data.js';
import { getFooterHtml } from './footer.js';
import { getHeaderTopHtml } from './header.js';
import { getAuthModalHtml } from './auth-modal.js';
import { getMessagesButtonHtml } from './messages-button.js';
import { initAuthModal } from '../auth-modal.js';

// Static hero-sidebar data
const HERO_SIDEBAR_DATA = {
  logo: 'https://img.lazcdn.com/us/domino/1ee015d6a5c62fd0339c88c657c1c183.jpg_120x120q80.jpg',
  logoAlt: 'Daraz',
  title: 'TRY DARAZ APP',
  starIcon: 'https://img.lazcdn.com/g/tps/imgextra/i4/O1CN01cAMOjU1zqQJZU8EbT_!!6000000006765-2-tps-19-18.png_80x80q80.png',
  starAlt: 'Star',
  ratedText: '4.8 Rated',
  enjoyTips: 'Download the App now',
  features: [
    {
      icon: 'https://img.lazcdn.com/g/tps/imgextra/i2/O1CN01n3PMa828kJZVuCbPp_!!6000000007970-2-tps-72-72.png_150x150q80.png',
      alt: 'Free Shipping',
      text: 'Free Shipping'
    },
    {
      icon: 'https://img.lazcdn.com/g/tps/imgextra/i3/O1CN01J03SMW1lebTE7xkaN_!!6000000004844-2-tps-72-72.png_150x150q80.png',
      alt: 'Vouchers',
      text: 'Exclusive Vouchers'
    }
  ],
  qrCode: 'https://img.drz.lazcdn.com/g/tps/imgextra/i2/O1CN01jHjmpl1pxcRVgFrYS_!!6000000005427-0-tps-150-150.jpg_360x360q80.jpg',
  qrAlt: 'QR Code',
  downloadTips: 'Download the App Now!'
};

// Generate hero-sidebar HTML from static data
function getHeroSidebarHtml() {
  const s = HERO_SIDEBAR_DATA;
  
  // Build features HTML
  const featuresHtml = s.features.map(f => `
    <div class="icon-item flex flex-row flex-items-center">
      <div class="common-img badge">
        <img src="${f.icon}" alt="${f.alt}" />
      </div>
      <span class="txt two-line-clamp">${f.text}</span>
    </div>
  `).join('');

  return `
    <div class="pc-download-module">
      <div class="flex flex-row flex-items-center">
        <div class="common-img logo">
          <img src="${s.logo}" alt="${s.logoAlt}" />
        </div>
        <span class="title two-line-clamp">${s.title}</span>
      </div>
      <div class="module-content">
        <div class="score flex flex-row flex-items-center">
          <div class="common-img star">
            <img src="${s.starIcon}" alt="${s.starAlt}" />
          </div>
          <span class="rated-txt">${s.ratedText}</span>
        </div>
        <div class="enjoy-tips-wrap flex flex-justify-center">
          <span class="enjoy-tips two-line-clamp">${s.enjoyTips}</span>
        </div>
        <div class="free-voucher-icons">
          ${featuresHtml}
        </div>
      </div>
      <div class="module-qr">
        <div class="content flex flex-row flex-items-center">
          <div class="common-img qr-code-image">
            <img src="${s.qrCode}" alt="${s.qrAlt}" />
          </div>
          <div class="download-btn flex flex-col flex-justify-between">
            <a href="/" class="btn btn-1"></a>
            <a href="/" class="btn btn-2"></a>
          </div>
        </div>
        <span class="download-tips two-line-clamp">${s.downloadTips}</span>
      </div>
    </div>
  `;
}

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
    const html = getHeaderTopHtml(isProduct);
    const fragment = htmlToFragment(html);
    headerMount.appendChild(fragment);

    const burgerTop = headerMount.querySelector('.head-top-burger');
    const burgerMain = headerMount.querySelector('.head-main-burger');
    const headTop = headerMount.querySelector('.head-top');
    
    // Handler for both burger buttons
    const toggleMenu = () => {
      const open = headTop.classList.toggle('head-top-open');
      if (burgerTop) burgerTop.setAttribute('aria-expanded', String(open));
      if (burgerMain) burgerMain.setAttribute('aria-expanded', String(open));
    };
    
    if (burgerTop && headTop) {
      burgerTop.addEventListener('click', toggleMenu);
    }
    
    if (burgerMain && headTop) {
      burgerMain.addEventListener('click', toggleMenu);
    }
  }

  // Initialize auth modal after all DOM elements are injected
  initAuthModal();
}

// Data-driven partials (categories, hero sidebar, sale banner, mega menu)
function initDataDrivenPartials() {
  const categoryMount = document.getElementById('category-list-mount');
  const sidebarMount = document.getElementById('hero-sidebar-mount');
  const bannerMount = document.getElementById('sale-banner-mount');

  // Hero sidebar - now using static data
  if (sidebarMount) {
    const html = getHeroSidebarHtml();
    const fragment = htmlToFragment(html);
    sidebarMount.appendChild(fragment);
  }

  if (categoryMount || bannerMount) {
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