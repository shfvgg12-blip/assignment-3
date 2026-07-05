import { formatPrice } from './utils.js';
import { cloneTemplate, setText, setSrc } from './template-utils.js';

export function createJfyCard(product, isFlashSale) {
  const productUrl = 'product.html?id=' + Number(product.id);

  if (isFlashSale) {
    const fragment = cloneTemplate('template-flash-product-card');
    const a = fragment.firstElementChild;
    a.href = productUrl;

    setSrc(fragment, 'img', product.mainImage);
    const img1 = fragment.querySelector('img');
    if (img1) img1.alt = product.title;

    const titleEl = fragment.querySelector('.card-rec-title');
    if (titleEl) titleEl.textContent = product.title;

    const currency = product.currency || 'Rs.';

    const priceCurrency = fragment.querySelector('.home-price .currency');
    if (priceCurrency) priceCurrency.textContent = currency;
    const priceVal = fragment.querySelector('.home-price .price');
    if (priceVal) priceVal.textContent = formatPrice(product.price);

    const origCurrency = fragment.querySelector('.fs-origin-price .currency');
    if (origCurrency) origCurrency.textContent = currency;
    const origPrice = fragment.querySelector('.fs-origin-price .price');
    if (origPrice) origPrice.textContent = formatPrice(product.originalPrice);

    const discount = fragment.querySelector('.item-discount');
    if (discount && product.discount) {
      discount.textContent = '-' + product.discount;
    }

    return a;
  }

  // Regular JFY card
  const fragment = cloneTemplate('template-product-card');
  const a = fragment.firstElementChild;
  a.href = productUrl;

  setSrc(fragment, 'img', product.mainImage);
  const img2 = fragment.querySelector('img');
  if (img2) img2.alt = product.title;

  const titleEl = fragment.querySelector('.card-rec-title');
  if (titleEl) titleEl.textContent = product.title;

  const currency = product.currency || 'Rs.';
  const priceCurrency = fragment.querySelector('.home-price .currency');
  if (priceCurrency) priceCurrency.textContent = currency;
  const priceVal = fragment.querySelector('.home-price .price');
  if (priceVal) priceVal.textContent = formatPrice(product.price);

  // Discount badge
  const hasDiscount = product.discount && product.discount !== '0%';
  const discountEl = fragment.querySelector('.home-discount');
  if (discountEl) {
    if (hasDiscount) {
      discountEl.textContent = ' -' + product.discount;
    } else {
      discountEl.style.display = 'none';
    }
  }

  // Rating — matches original structure exactly: <span class="rating"> x5 per layer
  const summary = product.reviews?.summary;
  const rating = summary ? summary.averageRating : product.rating;
  const ratingCount = summary ? summary.totalRatings : product.ratingCount;

  if (rating) {
    const ratingWidth = Math.round((rating / 5) * 100);

    // Build rating structure matching original innerHTML
    const ratingDiv = document.createElement('div');
    ratingDiv.className = 'd-flex flex-row align-items-end';

    const ratingsDiv = document.createElement('div');
    ratingsDiv.className = 'card-rec-ratings';

    // Top layer (filled, clipped by width)
    const topLayer = document.createElement('div');
    topLayer.className = 'card-rec-rating-layer top-layer checked';
    topLayer.style.width = ratingWidth + '%';
    for (let i = 0; i < 5; i++) {
      const span = document.createElement('span');
      span.className = 'rating';
      topLayer.appendChild(span);
    }

    // Bottom layer (empty, always full width)
    const bottomLayer = document.createElement('div');
    bottomLayer.className = 'card-rec-rating-layer';
    for (let i = 0; i < 5; i++) {
      const span = document.createElement('span');
      span.className = 'rating';
      bottomLayer.appendChild(span);
    }

    ratingsDiv.appendChild(topLayer);
    ratingsDiv.appendChild(bottomLayer);
    ratingDiv.appendChild(ratingsDiv);

    // Rating count comment
    const comment = document.createElement('div');
    comment.className = 'card-rec-ratings-comment';
    comment.textContent = '(' + (Number(ratingCount) || '') + ')';
    ratingDiv.appendChild(comment);

    // Append directly to card-rec-item-desc (no wrapper)
    const itemDesc = fragment.querySelector('.card-rec-item-desc');
    if (itemDesc) itemDesc.appendChild(ratingDiv);
  }

  return a;
}
