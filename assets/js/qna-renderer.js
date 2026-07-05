import { getCurrentProductId } from './utils.js';
import { cloneTemplate, setText, clearNode } from './template-utils.js';

function renderLoginTips() {
  return cloneTemplate('template-qna-login-tips');
}

function renderEmptyState() {
  return cloneTemplate('template-qna-empty');
}

function renderQuestionItem(item, index) {
  const fragment = cloneTemplate('template-qna-item');

  if (item.question) {
    const qContent = fragment.querySelector('.qna-item-group:first-child .qna-content');
    if (qContent) qContent.textContent = item.question;
    const qMeta = fragment.querySelector('.qna-item-group:first-child .qna-meta');
    if (qMeta) {
      qMeta.textContent = (item.customerName || 'Anonymous') + (item.questionTime ? ' - ' + item.questionTime : '');
    }
  }

  if (item.answer) {
    const aContent = fragment.querySelector('.qna-item-group:last-child .qna-content');
    if (aContent) aContent.textContent = item.answer;
    const aMeta = fragment.querySelector('.qna-item-group:last-child .qna-meta');
    if (aMeta) {
      aMeta.textContent = (item.sellerName || '') + (item.answerTime ? ' - ' + item.answerTime : '');
    }
  } else {
    const aGroup = fragment.querySelector('.qna-item-group:last-child');
    if (aGroup) {
      // Hide the SVG icon and content div to match original (no icon when unanswered)
      const aIcon = aGroup.querySelector('.qna-icon-a');
      if (aIcon) aIcon.style.display = 'none';
      const aContent = aGroup.querySelector('.qna-content');
      if (aContent) aContent.style.display = 'none';
      const aMeta = aGroup.querySelector('.qna-meta');
      if (aMeta) aMeta.textContent = 'No answer yet';
    }
  }

  const li = fragment.firstElementChild;
  if (li) li.dataset.questionId = String(item.itemQuestionId || index);

  return fragment;
}

function renderPopulatedState(items, sellerName, totalItems) {
  const container = document.createDocumentFragment();

  // Login tips
  container.appendChild(renderLoginTips());

  const wrapper = document.createElement('div');

  if (sellerName && totalItems > 0) {
    const title = document.createElement('div');
    title.className = 'qna-section-title';
    title.textContent = 'Other questions answered by ' + sellerName + ' (' + totalItems + ')';
    wrapper.appendChild(title);
  }

  const ul = document.createElement('ul');
  ul.className = 'qna-list';
  ul.setAttribute('data-spm', 'qa');

  items.forEach(function (item, idx) {
    ul.appendChild(renderQuestionItem(item, idx));
  });

  wrapper.appendChild(ul);
  container.appendChild(wrapper);

  return container;
}

function renderQnA(product) {
  const container = document.getElementById('qna-container');
  if (!container) return;

  const titleEl = document.querySelector('#qna-section .product-info-section-title.outer-title');
  if (!titleEl) return;

  const questions = product && product.questions;
  const items = questions && Array.isArray(questions.items) ? questions.items : [];
  const totalItems =
    questions && typeof questions.totalItems === 'number' ? questions.totalItems : items.length;

  titleEl.textContent = 'Questions about this product (' + totalItems + ')';

  clearNode(container);

  if (totalItems > 0 && items.length > 0) {
    const firstAnswer = items[0];
    const sellerName =
      firstAnswer && firstAnswer.sellerName ? firstAnswer.sellerName : product.seller || '';
    container.appendChild(renderPopulatedState(items, sellerName, totalItems));
  } else {
    container.appendChild(renderLoginTips());
    container.appendChild(renderEmptyState());
  }
}

export function initQnA(products) {
  const productId = getCurrentProductId();
  if (!products || products.length === 0) return;
  const product =
    products.find(function (p) {
      return p && p.id === productId;
    }) || products[0];
  renderQnA(product);
}
