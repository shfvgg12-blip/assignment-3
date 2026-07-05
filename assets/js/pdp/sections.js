import { formatPrice } from '../utils.js';
import { buildStarsPdpHtml } from '../rating-renderer.js';
import { createJfyCard } from '../shared-product-card.js';
import { cloneTemplate, setText, setSrc, clearNode } from '../template-utils.js';
import { getSiteData } from '../site-data.js';

// Cache for labels
let labelsCache = null;
async function getLabel(path) {
  if (!labelsCache) {
    const data = await getSiteData();
    labelsCache = data?.labels || {};
  }
  const keys = path.split('.');
  let value = labelsCache;
  for (const k of keys) {
    value = value?.[k];
  }
  return value || path;
}

export function updateTitle(product) {
  document.title = product.title;
  const titleEl = document.getElementById('product-title');
  if (titleEl) titleEl.textContent = product.title;
}

export function updatePdpChrome(product) {
  const wrap = document.querySelector('.product-info-badge-wrapper');
  if (wrap) {
    const prev = wrap.querySelector('.product-store-entry-badge');
    if (prev) prev.remove();
    if (product.mallEntryIcon) {
      const fragment = cloneTemplate('template-pdp-mall-badge');
      setSrc(fragment, 'img', product.mallEntryIcon);
      wrap.insertBefore(fragment, wrap.firstChild);
    }
  }

  const modInst = document.getElementById('module_installment');
  if (!modInst) return;
  if (!product.installmentLine) {
    clearNode(modInst);
    return;
  }
  clearNode(modInst);
  const fragment = cloneTemplate('template-pdp-installment');
  const desc = fragment.querySelector('.product-info-installment-desc');
  if (desc) desc.textContent = product.installmentLine;
  modInst.appendChild(fragment);
}

export function updatePrice(product) {
  const priceEl = document.getElementById('product-price');
  if (!priceEl) return;

  clearNode(priceEl);

  // Price banner
  if (product.priceBanner) {
    const fragment = cloneTemplate('template-pdp-price-banner');
    setSrc(fragment, 'img', product.priceBanner);
    priceEl.appendChild(fragment);
  }

  // Price
  const fragment = cloneTemplate('template-pdp-price');
  const currentPrice = fragment.querySelector(
    '.product-price-type-normal.product-price-color-orange',
  );
  if (currentPrice) currentPrice.textContent = product.currency + ' ' + formatPrice(product.price);

  if (product.originalPrice && Number(product.originalPrice) > Number(product.price)) {
    const origPrice = fragment.querySelector('.product-price-type-deleted');
    if (origPrice) origPrice.textContent = product.currency + ' ' + formatPrice(product.originalPrice);

    if (product.discount && parseFloat(product.discount) > 0) {
      const discEl = fragment.querySelector('.product-product-price-discount');
      if (discEl) discEl.textContent = '-' + product.discount;
    }
  } else {
    const originBlock = fragment.querySelector('.origin-block');
    if (originBlock) originBlock.style.display = 'none';
  }

  priceEl.appendChild(fragment);
}

export function updateRating(product) {
  const reviewSection = document.getElementById('product-rating');
  if (!reviewSection) return;

  const summary = product?.reviews?.summary;
  const rating = summary ? summary.averageRating : product.rating;
  const ratingCount = summary ? summary.totalRatings : product.ratingCount;

  if (!rating) {
    clearNode(reviewSection);
    const a = document.createElement('a');
    a.className = 'product-link product-link-size-s product-link-theme-blue product-review-summary-link';
    a.textContent = 'No Ratings';
    reviewSection.appendChild(a);
    return;
  }

  const starsHtml = buildStarsPdpHtml(rating);
  clearNode(reviewSection);
  const fragment = cloneTemplate('template-pdp-rating');
  const starsEl = fragment.querySelector('.product-review-summary-stars');
  if (starsEl) starsEl.innerHTML = starsHtml;
  const links = fragment.querySelectorAll('.product-review-summary-link');
  if (links[0]) links[0].textContent = Number(ratingCount) + ' Ratings';
  if (links[1]) links[1].textContent = '5 Answered Questions';
  reviewSection.appendChild(fragment);
}

export async function updateBrand(product) {
  const brandEl = document.getElementById('product-brand');
  if (!brandEl) return;

  clearNode(brandEl);
  const fragment = cloneTemplate('template-pdp-brand');

  const brandName = product.brand || 'No Brand';
  const brandLink = fragment.querySelector('.product-product-brand-brand-link');
  if (brandLink) {
    brandLink.textContent = brandName;
    brandLink.href = '/';
  }

  const moreLink = fragment.querySelector('.product-product-brand-suggestion-link');
  if (moreLink) {
    moreLink.textContent = 'More Mobiles from ' + brandName;
    moreLink.href = '/';
  }

  const freeShip = fragment.querySelector('.product-product-brand-freeship');
  if (freeShip) {
    if (product.freeShipping) {
      const label = await getLabel('product.freeShipping');
      freeShip.textContent = label;
      freeShip.style.display = '';
    } else {
      freeShip.style.display = 'none';
    }
  }

  brandEl.appendChild(fragment);
}

function sellerShopUrl(product) {
  return '/shop/' + (product.seller || 'seller').replace(/\s+/g, '-').toLowerCase() + '/';
}

export function updateSellerInfo(product) {
  const sellerLink = document.getElementById('seller-link');
  if (sellerLink) {
    sellerLink.textContent = product.seller || '';
    sellerLink.href = sellerShopUrl(product);
  }

  const sellerBadge = document.getElementById('seller-badge');
  if (sellerBadge && product.sellerBadge) {
    sellerBadge.src = product.sellerBadge;
    sellerBadge.style.display = 'block';
  }

  const sellerRatings = document.getElementById('seller-ratings');
  if (sellerRatings) {
    if (product.sellerRating != null) {
      sellerRatings.textContent = product.sellerRating + '%';
      sellerRatings.classList.toggle('rating-positive', product.sellerRating >= 90);
    } else {
      sellerRatings.parentElement.style.display = 'none';
    }
  }

  const sellerShips = document.getElementById('seller-ships');
  if (sellerShips) {
    sellerShips.textContent = '100%';
  }

  const sellerStoreLink = document.getElementById('seller-store-link');
  if (sellerStoreLink) {
    sellerStoreLink.href = sellerShopUrl(product);
  }

  const chatNow = document.getElementById('seller-chat-now');
  if (chatNow) {
    if (product.chatNow) {
      chatNow.style.display = '';
      chatNow.href = product.chatNow;
    } else {
      chatNow.style.display = 'none';
    }
  }

  const chatResponse = document.getElementById('seller-chat-response');
  if (chatResponse) {
    const value = product.chatResponseRate;
    chatResponse.textContent = value ? String(value) : 'Not enough data';
  }

  const tagsWrap = document.getElementById('seller-tags');
  const tagMall = document.getElementById('seller-tag-mall');
  const tagFlagship = document.getElementById('seller-tag-flagship');
  if (tagsWrap && tagMall && tagFlagship) {
    const isMall = Boolean(product.isMall);
    const isFlagship = Boolean(product.isFlagship);
    tagMall.style.display = isMall ? 'inline-block' : 'none';
    tagFlagship.style.display = isFlagship ? 'inline-block' : 'none';
    tagsWrap.style.display = isMall || isFlagship ? 'flex' : 'none';
  }

  const deliveryFee = document.getElementById('delivery-fee');
  if (deliveryFee) {
    if (product.freeShipping) {
      deliveryFee.textContent = 'Free';
    } else {
      deliveryFee.textContent = 'Rs. 405';
    }
  }

  const deliveryTime = document.querySelector('.delivery-option-item-time');
  if (deliveryTime && product.deliveryTime) deliveryTime.textContent = product.deliveryTime;

  const warrantyTitle = document.querySelector(
    '.delivery-option-item-type-no-warranty .delivery-option-item-title',
  );
  if (warrantyTitle && product.warrantyLabel) warrantyTitle.textContent = product.warrantyLabel;
}

function fisherYatesShuffle(arr) {
  const shuffled = arr.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = temp;
  }
  return shuffled;
}

export function renderRelatedProducts(products, currentId) {
  const existing = document.querySelector('.product-related');
  if (existing) existing.remove();

  const reviews = document.querySelector('.product-info-review');
  const container = document.querySelector('.product-main .container-main');
  if (!container) return;

  const relatedSection = document.createElement('div');
  relatedSection.className = 'product-related mx-auto';
  const titleFrag = cloneTemplate('template-pdp-related-title');
  relatedSection.appendChild(titleFrag);

  const relatedGrid = document.createElement('div');
  relatedGrid.className = 'card-rec-wrapper d-flex flex-row flex-wrap';

  const filtered = products.filter(function (p) {
    return p.id !== currentId;
  });
  const shuffled = fisherYatesShuffle(filtered).slice(0, 4);

  shuffled.forEach(function (p) {
    relatedGrid.appendChild(createJfyCard(p));
  });

  relatedSection.appendChild(relatedGrid);
  const qnaSection = document.getElementById('qna-section');
  if (qnaSection && qnaSection.parentNode) {
    qnaSection.parentNode.insertBefore(relatedSection, qnaSection.nextSibling);
  } else if (reviews && reviews.parentNode) {
    reviews.parentNode.insertBefore(relatedSection, reviews.nextSibling);
  } else if (container) {
    container.appendChild(relatedSection);
  }
}

export function renderBreadcrumb(product) {
  const breadcrumbList = document.getElementById('breadcrumb');
  if (!breadcrumbList) return;

  const path = Array.isArray(product.categoryPath) ? product.categoryPath : [];
  const items = path.concat([product.title]);

  clearNode(breadcrumbList);

  items.forEach(function (name, index) {
    const isLast = index === items.length - 1;
    const fragment = cloneTemplate(isLast ? 'template-pdp-breadcrumb-last' : 'template-pdp-breadcrumb-item');
    const anchor = fragment.querySelector('.breadcrumb-item-anchor');
    if (anchor) anchor.textContent = name;
    breadcrumbList.appendChild(fragment);
  });
}