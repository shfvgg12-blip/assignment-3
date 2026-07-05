import { cloneTemplate, setText, setSrc, clearNode } from '../template-utils.js';

function createCheckSvg() {
  return cloneTemplate('template-pdp-check-svg');
}

export function updateSKUSelection(product) {
  const skuProps = document.querySelectorAll('.sku-selector .sku-prop');
  if (!skuProps.length) return;

  const colorOptions = Array.isArray(product.colorOptions) ? product.colorOptions : [];
  const variantOptions = Array.isArray(product.storageOptions) ? product.storageOptions : [];
  const variantLabel = product.storageLabel || 'Storage Capacity';

  const fallbackImage =
    product.mainImage || (Array.isArray(product.images) && product.images[0]) || '';

  function normalizeImageUrl(url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('//')) return 'https:' + trimmed;
    return trimmed;
  }

  const colorProp = skuProps[0];

  function renderColorOptions() {
    if (!colorOptions.length) {
      colorProp.style.display = 'none';
      return;
    }

    const selectedOption =
      colorOptions.find((option) => option.selected) || colorOptions[0];

    colorProp.style.display = '';
    clearNode(colorProp);

    const sectionFrag = cloneTemplate('template-pdp-color-sku-section');
    const title = sectionFrag.querySelector('.section-title');
    if (title) title.textContent = product.colorLabel || 'Color Family';
    const nameEl = sectionFrag.querySelector('.sku-name');
    if (nameEl) nameEl.textContent = selectedOption.name;
    const contentDiv = sectionFrag.querySelector('.sku-prop-content-color');

    colorOptions.forEach(function (option, index) {
      const optFrag = cloneTemplate('template-pdp-color-sku');
      const span = optFrag.firstElementChild;
      const selected = option.selected;
      span.className = selected ? 'sku-variable-img-wrap-selected' : 'sku-variable-img-wrap';
      span.setAttribute('data-index', index);
      span.title = option.name;
      const img = optFrag.querySelector('img');
      if (img) {
        img.alt = option.name;
        img.src = normalizeImageUrl(option.image) || normalizeImageUrl(fallbackImage);
      }
      if (selected) {
        const checkSpan = document.createElement('span');
        checkSpan.className = 'svg-icon svg-icon-name-option-checked sku-variable-img-icon';
        const svgFrag = createCheckSvg();
        checkSpan.appendChild(svgFrag);
        span.appendChild(checkSpan);
      }
      contentDiv.appendChild(optFrag);
    });

    colorProp.appendChild(sectionFrag);
  }

  renderColorOptions();
  if (colorOptions.length && !colorProp.dataset.colorListener) {
    colorProp.dataset.colorListener = 'true';
    colorProp.addEventListener('click', function (e) {
      const wrapperElement = e.target.closest('.sku-variable-img-wrap, .sku-variable-img-wrap-selected');
      if (!wrapperElement) return;
      const index = Number(wrapperElement.getAttribute('data-index'));
      if (isNaN(index) || index < 0 || index >= colorOptions.length) return;
      colorOptions.forEach(function (option, i) {
        option.selected = i === index;
      });
      renderColorOptions();
    });
  }

  const storageProp = skuProps[1];

  function renderStorageOptions() {
    if (!storageProp || !variantOptions.length) {
      if (storageProp) storageProp.style.display = 'none';
      return;
    }

    let selectedIndex =
      typeof product.selectedStorageIndex === 'number' ? product.selectedStorageIndex : 0;
    if (selectedIndex < 0 || selectedIndex >= variantOptions.length) {
      selectedIndex = 0;
      product.selectedStorageIndex = 0;
    }

    storageProp.style.display = '';
    clearNode(storageProp);

    const sectionFrag = cloneTemplate('template-pdp-storage-sku-section');
    const title = sectionFrag.querySelector('.section-title');
    if (title) title.textContent = variantLabel;
    const nameEl = sectionFrag.querySelector('.sku-name');
    if (nameEl) nameEl.textContent = variantOptions[selectedIndex];
    const contentDiv = sectionFrag.querySelector('.sku-prop-content-storage');

    variantOptions.forEach(function (option, index) {
      const optFrag = cloneTemplate('template-pdp-storage-sku');
      const span = optFrag.firstElementChild;
      const selected = index === selectedIndex;
      span.className = selected ? 'sku-variable-name-selected' : 'sku-variable-name';
      span.setAttribute('data-index', index);
      span.title = option;
      const textSpan = optFrag.querySelector('.sku-variable-name-text');
      if (textSpan) textSpan.textContent = option;
      if (selected) {
        const checkSpan = document.createElement('span');
        checkSpan.className = 'svg-icon svg-icon-name-option-checked sku-variable-name-icon';
        const svgFrag = createCheckSvg();
        checkSpan.appendChild(svgFrag);
        span.appendChild(checkSpan);
      }
      contentDiv.appendChild(optFrag);
    });

    storageProp.appendChild(sectionFrag);
  }

  renderStorageOptions();
  if (storageProp && variantOptions.length && !storageProp.dataset.storageListener) {
    storageProp.dataset.storageListener = 'true';
    storageProp.addEventListener('click', function (e) {
      const wrapperElement = e.target.closest('.sku-variable-name, .sku-variable-name-selected');
      if (!wrapperElement) return;
      const index = Number(wrapperElement.getAttribute('data-index'));
      if (isNaN(index) || index < 0 || index >= variantOptions.length) return;
      product.selectedStorageIndex = index;
      renderStorageOptions();
    });
  }
}

export function updateCartButtons(product) {
  const cartConcern = document.querySelector('.product-cart-concern');
  if (!cartConcern) return;

  clearNode(cartConcern);

  const inStock = product.inStock !== false;
  const fragment = cloneTemplate(inStock ? 'template-pdp-cart-instock' : 'template-pdp-cart-outofstock');
  cartConcern.appendChild(fragment);
}

export function initQuantityControls() {
  const down = document.getElementById('qty-down');
  const up = document.getElementById('qty-up');
  const input = document.getElementById('qty-input');
  const hidden = document.querySelector('input[name="buyParams"]');
  if (!input) return;

  const min = Number(input.min) || 1;
  const max = Number(input.max) || 99;

  function updateValue(newVal) {
    let val = Math.max(min, Math.min(max, newVal));
    input.value = String(val);
    if (hidden) {
      try {
        const data = JSON.parse(hidden.value);
        if (data.items && data.items[0]) {
          data.items[0].quantity = val;
          hidden.value = JSON.stringify(data);
        }
      } catch (_) {}
    }
  }

  if (down) {
    down.addEventListener('click', function (e) {
      e.preventDefault();
      updateValue(Number(input.value || min) - 1);
    });
  }

  if (up) {
    up.addEventListener('click', function (e) {
      e.preventDefault();
      updateValue(Number(input.value || min) + 1);
    });
  }

  input.addEventListener('change', function () {
    updateValue(Number(input.value || min));
  });

  input.addEventListener('input', function () {
    updateValue(Number(input.value || min));
  });
}
