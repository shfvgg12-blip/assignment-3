import { cloneTemplate, setText, setSrc, clearNode } from '../template-utils.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function renderProductDetails(product) {
  const existing = document.querySelector('.product-detail__section');
  if (existing) existing.remove();

  const container = document.getElementById('container');
  if (!container) return;

  const detailSections = Array.isArray(product.details) ? product.details : [];

  // Build highlights
  const highlightsDiv = document.createElement('div');
  highlightsDiv.className = 'product-detail__highlights';
  const article = document.createElement('article');
  article.className = 'product-detail__article';

  const descriptionItems = (product.description || '')
    .split(/\r?\n|•/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => l.length > 1 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(l))
    .slice(0, 80);

  descriptionItems.forEach((item) => {
    const p = document.createElement('p');
    p.textContent = item;
    article.appendChild(p);
  });

  detailSections.forEach((section) => {
    const itemsArr = Array.isArray(section) && Array.isArray(section[1]) ? section[1] : [];
    itemsArr.forEach((item) => {
      const p = document.createElement('p');
      p.textContent = item;
      article.appendChild(p);
    });
  });

  if (article.children.length > 0) {
    highlightsDiv.appendChild(article);
  }

  // Build images
  const detailImages = Array.isArray(product.detailImages)
    ? product.detailImages.filter((src, i, arr) => typeof src === 'string' && src.trim() && arr.indexOf(src) === i)
    : [];

  const imagesDiv = document.createElement('div');
  imagesDiv.className = 'product-detail__images';
  detailImages.forEach((src) => {
    const img = document.createElement('img');
    img.src = escapeHtml(src);
    img.alt = escapeHtml(product.title) + ' detail';
    img.loading = 'lazy';
    img.decoding = 'async';
    imagesDiv.appendChild(img);
  });

  const bodyDiv = document.createElement('div');
  bodyDiv.className = 'product-detail__body';

  const contentDiv = document.createElement('div');
  contentDiv.className = 'product-detail__content';

  const contentInner = document.createElement('div');
  contentInner.className = 'product-detail__content-inner';

  const hasContent = highlightsDiv.children.length > 0 || imagesDiv.children.length > 0;

  if (hasContent) {
    if (highlightsDiv.children.length > 0) contentInner.appendChild(highlightsDiv);
    if (imagesDiv.children.length > 0) contentInner.appendChild(imagesDiv);
  } else {
    const fallback = document.createElement('article');
    fallback.className = 'product-detail__article';
    const p = document.createElement('p');
    p.textContent = 'No detailed description available.';
    fallback.appendChild(p);
    contentInner.appendChild(fallback);
  }

  contentDiv.appendChild(contentInner);

  const fadeDiv = document.createElement('div');
  fadeDiv.className = 'product-detail__fade';
  contentDiv.appendChild(fadeDiv);

  bodyDiv.appendChild(contentDiv);

  const actionsDiv = document.createElement('div');
  actionsDiv.className = 'product-detail__actions';
  const toggleBtn = document.createElement('button');
  toggleBtn.className = 'product-detail__view-more';
  toggleBtn.type = 'button';
  toggleBtn.textContent = 'VIEW MORE';
  actionsDiv.appendChild(toggleBtn);
  bodyDiv.appendChild(actionsDiv);

  const detailSection = document.createElement('section');
  detailSection.className = 'product-detail__section';
  const title = document.createElement('h2');
  title.className = 'product-detail__title';
  title.textContent = 'Product details of ' + product.title;
  detailSection.appendChild(title);
  detailSection.appendChild(bodyDiv);

  const reviewsSection = document.getElementById('reviews-section');
  if (reviewsSection && reviewsSection.parentNode) {
    reviewsSection.parentNode.insertBefore(detailSection, reviewsSection);
  } else {
    container.parentNode.insertBefore(detailSection, container.nextSibling);
  }

  // Init collapse
  initDetailCollapse(contentDiv, contentInner, toggleBtn);
}

function initDetailCollapse(detailContent, detailContentInner, toggleBtn) {
  const COLLAPSED_HEIGHT = 720;

  function applyCollapse(needsCollapse) {
    if (needsCollapse) {
      detailContent.classList.add('is-collapsed');
      detailContent.classList.remove('is-expanded');
      detailContent.style.maxHeight = COLLAPSED_HEIGHT + 'px';
      toggleBtn.style.display = 'inline-block';
    } else {
      detailContent.classList.remove('is-collapsed');
      detailContent.classList.add('is-expanded');
      detailContent.style.maxHeight = 'none';
      toggleBtn.style.display = 'none';
    }
  }

  function checkCollapse() {
    applyCollapse(detailContentInner.scrollHeight > COLLAPSED_HEIGHT);
  }

  let userInteracted = false;

  checkCollapse();

  let collapseTimeout = null;
  const images = detailContentInner.querySelectorAll('img');
  if (images.length === 0) {
    checkCollapse();
  } else {
    let loadedCount = 0;
    const onLoad = function () {
      loadedCount++;
      if (!userInteracted && loadedCount === images.length) requestAnimationFrame(checkCollapse);
    };
    images.forEach(function (img) {
      if (img.complete) {
        loadedCount++;
      } else {
        img.addEventListener('load', onLoad);
        img.addEventListener('error', onLoad);
      }
    });
    collapseTimeout = setTimeout(function () {
      if (!userInteracted) checkCollapse();
    }, 3000);
  }

  let expandTimeout = null;
  let expandTransitionHandler = null;

  toggleBtn.addEventListener('click', function () {
    userInteracted = true;
    if (collapseTimeout) {
      clearTimeout(collapseTimeout);
      collapseTimeout = null;
    }
    const expanded = detailContent.classList.toggle('is-expanded');
    detailContent.classList.toggle('is-collapsed', !expanded);

    if (expandTimeout) {
      clearTimeout(expandTimeout);
      expandTimeout = null;
    }
    if (expandTransitionHandler) {
      detailContent.removeEventListener('transitionend', expandTransitionHandler);
      expandTransitionHandler = null;
    }

    if (expanded) {
      const fullHeight = detailContentInner.scrollHeight;
      detailContent.style.maxHeight = fullHeight + 'px';

      expandTransitionHandler = function () {
        if (detailContent.classList.contains('is-expanded')) {
          detailContent.style.maxHeight = 'none';
        }
        if (expandTransitionHandler) {
          detailContent.removeEventListener('transitionend', expandTransitionHandler);
          expandTransitionHandler = null;
        }
        if (expandTimeout) {
          clearTimeout(expandTimeout);
          expandTimeout = null;
        }
      };
      detailContent.addEventListener('transitionend', expandTransitionHandler);

      expandTimeout = setTimeout(expandTransitionHandler, 350);
    } else {
      const fullHeight = detailContentInner.scrollHeight;
      detailContent.style.maxHeight = fullHeight + 'px';
      void detailContent.offsetHeight;
      detailContent.style.maxHeight = COLLAPSED_HEIGHT + 'px';
    }

    toggleBtn.textContent = expanded ? 'VIEW LESS' : 'VIEW MORE';
  });
}
