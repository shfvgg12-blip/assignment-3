import { getScrollY } from './utils.js';

let header, headTop, gapElement;
let scrollContainer;
let isCompact = false;
let isGapHidden = false;
let isInitialized = false;

function findElements() {
  header = document.querySelector('.head');
  headTop = document.querySelector('.head-top');
  gapElement = document.querySelector('.gap-div');
  
  const mainScroll = document.getElementById('main-scroll');
  scrollContainer = mainScroll || window;
  
  return header && headTop;
}

function updateHeader() {
  const scrollY = getScrollY(scrollContainer);

  const shouldBeCompact = scrollY > 0;
  const shouldHideGap = scrollY > 0;

  if (isCompact !== shouldBeCompact || isGapHidden !== shouldHideGap) {
    isCompact = shouldBeCompact;
    isGapHidden = shouldHideGap;

    if (gapElement) {
      gapElement.classList.toggle('gap-hidden', isGapHidden);
    }

    if (headTop) {
      // Check if burger menu is open - don't hide the header top if it is
      const isMenuOpen = headTop.classList.contains('head-top-open');
      headTop.classList.toggle('head-top-hidden', isCompact && !isMenuOpen);
    }

    if (header) {
      header.classList.toggle('head-compact', isCompact);
    }
  }
}

function initStickyHeader() {
  if (findElements()) {
    if (!isInitialized) {
      isInitialized = true;
      updateHeader();
      
      const mainScroll = document.getElementById('main-scroll');
      if (mainScroll) {
        mainScroll.addEventListener('scroll', updateHeader, { passive: true });
      }
      window.addEventListener('scroll', updateHeader, { passive: true });
    }
  } else {
    setTimeout(initStickyHeader, 100);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStickyHeader);
} else {
  initStickyHeader();
}