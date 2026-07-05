import { authModalHtml } from './auth-modal.js';
import { messagesButtonHtml } from './messages-button.js';
import { getFooterHtml } from './footer.js';
import { getHeaderTopHtml } from './header.js';
import { getCategoryListHtml } from './home-categories.js';
import { getMegaMenuTreeHtml } from './mega-menu.js';

const authMount = document.getElementById('auth-modal-mount');
if (authMount) authMount.innerHTML = authModalHtml;

const msgMount = document.getElementById('messages-button-mount');
if (msgMount) msgMount.innerHTML = messagesButtonHtml;

const footerMount = document.getElementById('footer-mount');
if (footerMount) {
  const includeThird = document.body.classList.contains('home-page');
  footerMount.innerHTML = getFooterHtml(includeThird);
}

const headerMount = document.getElementById('header-top-mount');
if (headerMount) {
  const isProduct = document.body.classList.contains('product-page');
  headerMount.innerHTML = getHeaderTopHtml(isProduct);

  const burger = headerMount.querySelector('.head-top-burger');
  const headTop = headerMount.querySelector('.head-top');
  if (burger && headTop) {
    burger.addEventListener('click', () => {
      const open = headTop.classList.toggle('head-top-open');
      burger.setAttribute('aria-expanded', String(open));
    });
  }
}

const catMount = document.getElementById('category-list-mount');
if (catMount) {
  catMount.innerHTML = getCategoryListHtml();
}

const megaMenuMount = document.getElementById('mega-menu-mount');
if (megaMenuMount) {
  megaMenuMount.outerHTML = getMegaMenuTreeHtml();
}
