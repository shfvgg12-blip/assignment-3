import { createJfyCard } from './shared-product-card.js';
import { cloneTemplate, clearNode } from './template-utils.js';

export function renderFlashSaleProducts(products) {
  const flashSaleSection = document.getElementById('js_flashSale');
  if (!flashSaleSection) return;

  const flashSaleContent = flashSaleSection.querySelector('.card-flash-content');
  if (!flashSaleContent) return;

  clearNode(flashSaleContent);

  const contentHeader = document.createElement('div');
  contentHeader.className = 'card-flash-content-header';
  const headerFrag = cloneTemplate('template-flash-header');
  contentHeader.appendChild(headerFrag);
  flashSaleContent.appendChild(contentHeader);

  const wrapper = document.createElement('div');
  wrapper.className = 'card-rec-wrapper';

  const flashSaleProducts = products.slice(24, 30);
  flashSaleProducts.forEach(function (product) {
    wrapper.appendChild(createJfyCard(product, true));
  });

  flashSaleContent.appendChild(wrapper);
}

const JUST_FOR_YOU_INITIAL = 24;
const JUST_FOR_YOU_BATCH = 12;

let justForYouProducts = [];
let justForYouVisibleCount = 0;

function appendJustForYouProducts(wrapper, endIndex) {
  for (let i = justForYouVisibleCount; i < endIndex; i++) {
    wrapper.appendChild(createJfyCard(justForYouProducts[i]));
  }
  justForYouVisibleCount = endIndex;
}

export function renderHomepageProducts(products) {
  const justForYouSection = document.getElementById('js_justForYou');
  if (!justForYouSection) return;

  const wrapper = justForYouSection.querySelector('.card-rec-wrapper');
  if (!wrapper) return;

  justForYouProducts = products || [];
  justForYouVisibleCount = 0;
  clearNode(wrapper);

  const initialEnd = Math.min(JUST_FOR_YOU_INITIAL, justForYouProducts.length);
  appendJustForYouProducts(wrapper, initialEnd);

  let loadMoreContainer = justForYouSection.querySelector('.just-for-you-card-load-more');
  if (!loadMoreContainer) {
    loadMoreContainer = document.createElement('div');
    loadMoreContainer.className = 'just-for-you-card-load-more';
    const btnFrag = cloneTemplate('template-load-more');
    loadMoreContainer.appendChild(btnFrag);
    const containerMain = justForYouSection.querySelector('.container-main');
    if (containerMain) {
      containerMain.appendChild(loadMoreContainer);
    } else {
      justForYouSection.appendChild(loadMoreContainer);
    }
  }

  const loadMoreButton = loadMoreContainer.querySelector('.load-more-button');
  if (loadMoreButton) {
    loadMoreButton.addEventListener('click', function () {
      if (justForYouVisibleCount >= justForYouProducts.length) return;
      const nextEnd = Math.min(justForYouVisibleCount + JUST_FOR_YOU_BATCH, justForYouProducts.length);
      appendJustForYouProducts(wrapper, nextEnd);
      if (justForYouVisibleCount >= justForYouProducts.length) {
        loadMoreContainer.style.display = 'none';
      }
    });
  }

  loadMoreContainer.style.display = justForYouVisibleCount >= justForYouProducts.length ? 'none' : 'block';
}
