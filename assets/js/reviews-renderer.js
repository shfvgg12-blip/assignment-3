import { buildStarsInnerHtml, buildSimpleStarsHtml, buildSolidStarSvg, clampRating } from './rating-renderer.js';
import { getCurrentProductId } from './utils.js';
import { cloneTemplate, setText, clearNode } from './template-utils.js';

const REVIEWS_PER_PAGE = 20;
const PAGINATION_DELTA = 2;

let currentProduct = null;
let currentPage = 1;
let currentFilter = 'all';
let currentSort = 'relevance';

function toSafeNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeReviewRating(rawRating) {
  return Math.max(1, Math.min(5, Math.round(clampRating(rawRating))));
}

function calculateSummaryFromReviews(reviews) {
  if (!Array.isArray(reviews) || reviews.length === 0) {
    return {
      averageRating: 0,
      totalRatings: 0,
      starDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    };
  }

  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let total = 0;
  let sum = 0;

  reviews.forEach((review) => {
    const normalized = clampRating(review?.rating);
    const bucket = normalizeReviewRating(review?.rating);
    distribution[String(bucket)] += 1;
    sum += normalized;
    total += 1;
  });

  return {
    averageRating: total ? sum / total : 0,
    totalRatings: total,
    starDistribution: distribution,
  };
}

function getReviewSummary(product) {
  const fromData = product?.reviews?.summary;
  if (fromData && typeof fromData === 'object') {
    return {
      averageRating: clampRating(fromData.averageRating),
      totalRatings: Math.max(0, Math.floor(toSafeNumber(fromData.totalRatings))),
      starDistribution: Object.fromEntries(
        [1, 2, 3, 4, 5].map((n) => [
          n,
          Math.max(0, Math.floor(toSafeNumber(fromData.starDistribution?.[n]))),
        ]),
      ),
    };
  }
  return calculateSummaryFromReviews(product?.reviews?.reviews || []);
}

function renderStarsForDisplay(rating) {
  return (
    '<div class="i-rate"><div class="container-star" style="width: 166.25px; height: 33.25px;">' +
    buildStarsInnerHtml(rating, '', 'review_summary_star') +
    '</div></div>'
  );
}

function renderRatingSummary(summary) {
  const avgRating = document.getElementById('avg-rating');
  const totalRatings = document.getElementById('total-ratings');
  const avgStars = document.getElementById('avg-stars');
  const safeSummary = summary || {};
  const averageRating = clampRating(safeSummary.averageRating);
  const total = Math.max(0, Math.floor(toSafeNumber(safeSummary.totalRatings)));

  if (avgRating) avgRating.textContent = averageRating.toFixed(1);
  if (totalRatings) totalRatings.textContent = total.toLocaleString();
  if (avgStars) avgStars.innerHTML = renderStarsForDisplay(averageRating);
}

function renderStarDistribution(distribution) {
  const container = document.getElementById('star-distribution');
  if (!container) return;
  const safeDistribution = distribution || {};
  const counts = [1, 2, 3, 4, 5].map((n) =>
    Math.max(0, Math.floor(toSafeNumber(safeDistribution[n]))),
  );
  const total = counts.reduce((sum, c) => sum + c, 0);

  clearNode(container);

  [5, 4, 3, 2, 1].forEach((starValue) => {
    const count = counts[starValue - 1];
    const percentage = total > 0 ? (count / total) * 100 : 0;

    const fragment = cloneTemplate('template-star-dist-row');
    const iRate = fragment.querySelector('.i-rate');
    if (iRate) {
      let starsHtml = '';
      for (let i = 1; i <= 5; i++) {
        starsHtml +=
          '<div class="rating-star rating-star-readonly">' +
          '<div class="rating-star-item">' +
          '<svg width="100%" height="100%" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          buildSolidStarSvg(i, starValue) +
          '</svg>' +
          '</div></div>';
      }
      iRate.innerHTML = starsHtml;
    }
    const fgBar = fragment.querySelector('.bar.fg');
    if (fgBar) {
      fgBar.style.setProperty('--fill-percent', Math.max(0, Math.min(100, percentage)).toFixed(5));
    }
    const percentSpan = fragment.querySelector('.percent');
    if (percentSpan) percentSpan.textContent = String(count);

    container.appendChild(fragment);
  });
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const day = String(date.getDate()).padStart(2, '0');
  const month = date.toLocaleDateString('en-GB', { month: 'short' });
  const year = date.getFullYear();
  return day + ' ' + month + ' ' + year;
}

function renderReviewItem(review) {
  const fragment = cloneTemplate('template-review-item');

  const itemDiv = fragment.querySelector('.item');
  if (itemDiv) itemDiv.dataset.reviewId = String(review.id || '');

  // Stars
  const starContainer = fragment.querySelector('.container-star.star-container');
  if (starContainer) {
    starContainer.innerHTML = buildSimpleStarsHtml(review.rating);
  }

  // Date
  const dateEl = fragment.querySelector('.title.right');
  if (dateEl) dateEl.textContent = formatDate(review.date);

  // Reviewer name
  const middle = fragment.querySelector('.middle');
  if (middle) {
    const spans = middle.querySelectorAll('span');
    if (spans[0]) spans[0].textContent = review.reviewerName || 'Anonymous';
    if (spans[1]) {
      if (review.verified) {
        const verifiedWrap = document.createElement('span');
        const vImg = document.createElement('img');
        vImg.className = 'verify-image';
        vImg.width = 15;
        vImg.height = 16;
        vImg.src = 'https://img.lazcdn.com/g/tps/tfs/TB1bOqBeb_I8KJjy1XaXXbsxpXa-30-32.png';
        vImg.alt = '';
        const vText = document.createElement('span');
        vText.className = 'verify';
        vText.textContent = 'Verified Purchase';
        verifiedWrap.appendChild(vImg);
        verifiedWrap.appendChild(vText);
        spans[1].replaceWith(verifiedWrap);
      } else {
        spans[1].textContent = '';
      }
    }
  }

  // Content
  const contentEl = fragment.querySelector('.item-content > .content');
  if (contentEl) contentEl.textContent = review.content;

  // Images
  const imageContainer = fragment.querySelector('.review-image');
  if (imageContainer && review.images && review.images.length > 0) {
    imageContainer.style.display = '';
    const list = imageContainer.querySelector('.review-image-list');
    if (list) {
      review.images.forEach((img) => {
        const imgFrag = cloneTemplate('template-review-image');
        const div = imgFrag.querySelector('.image');
        if (div) div.style.backgroundImage = "url('" + img.replace(/'/g, "\\'") + "')";
        list.appendChild(imgFrag);
      });
    }
  }

  // Helpful count
  const helpfulEl = fragment.querySelector('.bottom .left-content .like-icon + span');
  if (helpfulEl) helpfulEl.textContent = String(review.helpfulCount || 0);

  // Seller reply
  const replyWrapper = fragment.querySelector('.seller-reply-wrapper');
  if (replyWrapper && review.sellerReply) {
    replyWrapper.style.display = '';
    const replyTitle = replyWrapper.querySelector('.item-title span');
    if (replyTitle) replyTitle.textContent = 'Seller Response - ' + formatDate(review.sellerReply.date);
    const replyContent = replyWrapper.querySelector('.item-content-seller-reply .content');
    if (replyContent) replyContent.textContent = review.sellerReply.content;
  }

  return fragment;
}

function filterAndSortReviews(reviews) {
  let filtered = [...reviews];

  if (currentFilter !== 'all') {
    const starValue = parseInt(currentFilter, 10);
    filtered = filtered.filter((r) => r.rating === starValue);
  }

  switch (currentSort) {
    case 'most-recent':
      filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
      break;
    case 'rating-high-low':
      filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      break;
    case 'rating-low-high':
      filtered.sort((a, b) => (a.rating || 0) - (b.rating || 0));
      break;
    default:
      break;
  }

  return filtered;
}

function renderReviews(reviews) {
  const container = document.getElementById('reviews-list');
  if (!container) return;

  if (!Array.isArray(reviews) || reviews.length === 0) {
    clearNode(container);
    const div = document.createElement('div');
    div.className = 'reviews-loading';
    div.textContent = 'No reviews yet';
    container.appendChild(div);
    return;
  }

  const processedReviews = filterAndSortReviews(reviews);
  const startIndex = (currentPage - 1) * REVIEWS_PER_PAGE;
  const endIndex = startIndex + REVIEWS_PER_PAGE;
  const pageReviews = processedReviews.slice(startIndex, endIndex);

  clearNode(container);

  pageReviews.forEach((review) => {
    const el = renderReviewItem(review);
    container.appendChild(el);
  });

  renderPagination(processedReviews.length);
}

function renderPagination(totalReviews) {
  const container = document.getElementById('pagination-container');
  if (!container) return;

  const totalPages = Math.ceil(totalReviews / REVIEWS_PER_PAGE);
  const pagesContainer = container.querySelector('.pager-pages');
  if (!pagesContainer) return;

  clearNode(pagesContainer);

  if (totalPages <= 1) return;

  // Prev button
  const prevFrag = cloneTemplate('template-pagination-prev');
  const prevBtn = prevFrag.firstElementChild;
  if (currentPage === 1) prevBtn.setAttribute('disabled', '');
  prevBtn.dataset.page = String(currentPage - 1);
  pagesContainer.appendChild(prevFrag);

  // Page numbers wrapped in pager-list (matching original structure)
  const pagerList = document.createElement('div');
  pagerList.className = 'pager-list';
  const pageNumbers = getPageNumbers(currentPage, totalPages);
  pageNumbers.forEach((page) => {
    if (page === '...') {
      const fragment = cloneTemplate('template-pagination-ellipsis');
      pagerList.appendChild(fragment);
    } else {
      const fragment = cloneTemplate('template-pagination-page');
      const btn = fragment.firstElementChild;
      btn.textContent = String(page);
      btn.dataset.page = String(page);
      if (page === currentPage) btn.classList.add('current');
      pagerList.appendChild(fragment);
    }
  });
  pagesContainer.appendChild(pagerList);

  // Next button
  const nextFrag = cloneTemplate('template-pagination-next');
  const nextBtn = nextFrag.firstElementChild;
  if (currentPage === totalPages) nextBtn.setAttribute('disabled', '');
  nextBtn.dataset.page = String(currentPage + 1);
  pagesContainer.appendChild(nextFrag);

  // Wire events
  pagesContainer.querySelectorAll('[data-page]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      goToPage(Number(btn.dataset.page));
    });
  });
}

function getPageNumbers(current, total) {
  const pages = [];
  const delta = PAGINATION_DELTA;

  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i);
  } else {
    pages.push(1);

    if (current > delta + 2) pages.push('...');

    const start = Math.max(2, current - delta);
    const end = Math.min(total - 1, current + delta);

    for (let i = start; i <= end; i++) pages.push(i);

    if (current < total - delta - 1) pages.push('...');

    pages.push(total);
  }

  return pages;
}

function goToPage(page) {
  const reviews = currentProduct?.reviews?.reviews;
  if (!Array.isArray(reviews)) return;
  const totalPages = Math.max(1, Math.ceil(filterAndSortReviews(reviews).length / REVIEWS_PER_PAGE));
  if (page < 1 || page > totalPages) return;
  currentPage = page;
  renderReviews(currentProduct.reviews.reviews);
  scrollToReviews();
}

function scrollToReviews() {
  const reviewsSection = document.getElementById('reviews-section');
  if (reviewsSection) {
    reviewsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function openDropdown(dropdown) {
  if (!dropdown) return;
  dropdown.classList.remove('closing', 'opening');
  dropdown.classList.add('show');
  void dropdown.offsetWidth;
  dropdown.classList.add('opening');
  dropdown.addEventListener('animationend', function onOpenEnd(e) {
    if (e.animationName === 'expandInDown') {
      dropdown.classList.remove('opening');
      dropdown.removeEventListener('animationend', onOpenEnd);
    }
  });
}

function closeDropdown(dropdown) {
  if (!dropdown || !dropdown.classList.contains('show')) return;
  dropdown.classList.remove('opening');
  dropdown.classList.add('closing');
  dropdown.addEventListener('animationend', function onCloseEnd(e) {
    if (e.animationName === 'expandOutUp') {
      dropdown.classList.remove('show', 'closing');
      dropdown.removeEventListener('animationend', onCloseEnd);
    }
  });
}

function setDropdownState(dropdown, show) {
  if (show) openDropdown(dropdown);
  else closeDropdown(dropdown);
}

function wireDropdown(operator, dropdown, other) {
  if (!operator || !dropdown) return;
  operator.addEventListener('click', (e) => {
    e.stopPropagation();
    const show = !dropdown.classList.contains('show');
    setDropdownState(dropdown, show);
    if (show && other) setDropdownState(other, false);
  });
}

function wireOptions(selector, key, setVal, labelId, dropdown) {
  const options = document.querySelectorAll(selector);
  options.forEach((option) => {
    option.addEventListener('click', (e) => {
      e.stopPropagation();
      setVal(option.dataset[key]);
      currentPage = 1;
      options.forEach((opt) => opt.classList.remove('active'));
      option.classList.add('active');
      document.getElementById(labelId).textContent = option.textContent;
      if (dropdown) setDropdownState(dropdown, false);
      if (currentProduct && currentProduct.reviews) {
        renderReviews(currentProduct.reviews.reviews);
      }
    });
  });
}

function initDropdowns() {
  const filterOperator = document.getElementById('filter-oper');
  const filterDropdown = document.getElementById('filter-dropdown');
  const sortOperator = document.getElementById('sort-oper');
  const sortDropdown = document.getElementById('sort-dropdown');

  wireDropdown(filterOperator, filterDropdown, sortDropdown);
  wireDropdown(sortOperator, sortDropdown, filterDropdown);

  document.addEventListener('click', (e) => {
    [
      [filterOperator, filterDropdown],
      [sortOperator, sortDropdown],
    ].forEach(([operator, dropdown]) => {
      if (dropdown && !operator.contains(e.target) && !dropdown.contains(e.target)) {
        setDropdownState(dropdown, false);
      }
    });
  });

  wireOptions('.filter-option', 'filter', (v) => (currentFilter = v), 'filter-current', filterDropdown);
  wireOptions('.sort-option', 'sort', (v) => (currentSort = v), 'sort-current', sortDropdown);
}

export function initReviews(products) {
  const productId = getCurrentProductId();
  if (!products || products.length === 0) return;

  currentProduct = products.find((p) => p.id === productId) || products[0];

  if (!currentProduct || !currentProduct.reviews) {
    const reviewsSection = document.getElementById('reviews-section') || document.querySelector('.product-info-review');
    if (reviewsSection) reviewsSection.style.display = 'none';
    return;
  }

  const reviewItems = currentProduct.reviews.reviews || [];
  const summary = getReviewSummary(currentProduct);
  renderRatingSummary(summary);
  renderStarDistribution(summary.starDistribution || {});
  renderReviews(reviewItems);

  const titleEl = document.getElementById('reviews-title');
  if (titleEl) titleEl.textContent = 'Ratings & Reviews of ' + currentProduct.title;

  initDropdowns();
}
