import { getProductsData } from './utils.js';
import { cloneTemplate, setText } from './template-utils.js';

export function initHotKeywords() {
  getProductsData().then(function (d) {
    if (!d || !d.hotKeywords) return;
    const container = document.querySelector('.hot-keywords-container');
    if (!container) return;

    d.hotKeywords.forEach(function (k, index) {
      const fragment = cloneTemplate('template-hot-keyword');
      const a = fragment.firstElementChild;
      a.textContent = k;
      a.href = '/';
      if (index > 0) {
        a.classList.add('divider-before');
      }
      container.appendChild(fragment);
    });
  });
}

export function initCategoriesDropdown() {
  const categoryLabel = document.querySelector('.site-menu-nav-category-label');
  const categoryDiv = document.querySelector('.site-menu-nav-category');
  const menu = document.querySelector('.site-menu-nav-menu');
  if (!categoryLabel || !categoryDiv || !menu) return;

  let hideTimeout = null;

  function showMenu() {
    clearTimeout(hideTimeout);
    categoryDiv.classList.add('label-hovered');
  }

  function hideMenu() {
    hideTimeout = setTimeout(function () {
      categoryDiv.classList.remove('label-hovered');
    }, 150);
  }

  categoryLabel.addEventListener('mouseenter', showMenu);
  categoryLabel.addEventListener('mouseleave', hideMenu);

  menu.addEventListener('mouseenter', function () {
    clearTimeout(hideTimeout);
  });
  menu.addEventListener('mouseleave', hideMenu);
}
