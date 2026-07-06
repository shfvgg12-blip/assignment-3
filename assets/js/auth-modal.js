// Module-level variables
let modalWrapper;
let modalContainer;
let signupContent;
let loginContent;
let authScrollContainer;
let switchTimeout = null;
let pendingContent = null;

// Helper functions
function buildEyeOpenSvg() {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  svg.setAttribute('viewBox', '0 0 36 36');
  svg.setAttribute('fill', 'none');
  svg.style.display = 'block';

  const path1 = document.createElementNS(namespace, 'path');
  path1.setAttribute('d', 'M32.711 11c-3.166 4.841-8.573 8.03-14.71 8.03-6.139 0-11.546-3.189-14.712-8.03M9.79 17.5l-3 5m8.5-3-1 5.5m12.5-7.5 3 5m-8.5-3 1 5.5');
  svg.appendChild(path1);

  return svg;
}

function buildEyeClosedSvg() {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  svg.setAttribute('viewBox', '0 0 36 36');
  svg.setAttribute('fill', 'none');
  svg.style.display = 'block';

  const circle = document.createElementNS(namespace, 'circle');
  circle.setAttribute('cx', '18');
  circle.setAttribute('cy', '17.5');
  circle.setAttribute('r', '4');
  circle.setAttribute('stroke', '#858b9c');
  circle.setAttribute('stroke-width', '3');
  svg.appendChild(circle);

  const path1 = document.createElementNS(namespace, 'path');
  path1.setAttribute('d', 'M3.284 18.47a1.77 1.77 0 0 1 0-1.94c3.167-4.84 8.573-8.03 14.711-8.03s11.545 3.19 14.711 8.03a1.77 1.77 0 0 1 0 1.94c-3.166 4.84-8.573 8.03-14.71 8.03-6.139 0-11.545-3.19-14.712-8.03');
  path1.setAttribute('stroke', '#555');
  path1.setAttribute('stroke-width', '3');
  svg.appendChild(path1);

  return svg;
}

function clearNode(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

// Modal control functions
function openModal() {
  const scrollBarWidth = authScrollContainer.offsetWidth - authScrollContainer.clientWidth;
  authScrollContainer.classList.add('overflow-y-hidden');
  const messagesButton = document.querySelector('.messages-button-container');
  if (messagesButton) messagesButton.style.right = `calc(65px - ${scrollBarWidth}px)`;
  modalWrapper.classList.remove('d-none');
  modalWrapper.classList.add('d-flex');
  void modalWrapper.offsetWidth;
  modalWrapper.classList.add('modal-open');
}

function closeModal() {
  clearTimeout(switchTimeout);
  modalContainer.classList.remove('switching');
  if (pendingContent) {
    pendingContent.classList.add('active');
    pendingContent = null;
  }
  modalWrapper.classList.remove('modal-open');
  setTimeout(() => {
    modalWrapper.classList.remove('d-flex');
    modalWrapper.classList.add('d-none');
    authScrollContainer.classList.remove('overflow-y-hidden');
    const messagesButton = document.querySelector('.messages-button-container');
    if (messagesButton) messagesButton.style.right = '';
  }, 200);
}

function switchContent(fromContent, toContent) {
  modalContainer.classList.add('switching');
  void modalContainer.offsetWidth;
  fromContent.classList.remove('active');
  pendingContent = toContent;

  switchTimeout = setTimeout(() => {
    toContent.classList.add('active');
    pendingContent = null;
    switchTimeout = setTimeout(() => {
      modalContainer.classList.remove('switching');
      switchTimeout = null;
    }, 500);
  }, 500);
}

function showLogin() {
  if (loginContent.classList.contains('active') || modalContainer.classList.contains('switching'))
    return;

  if (modalWrapper.classList.contains('modal-open') && signupContent.classList.contains('active')) {
    switchContent(signupContent, loginContent);
  } else {
    loginContent.classList.add('active');
    signupContent.classList.remove('active');
  }
}

function showSignup() {
  if (signupContent.classList.contains('active') || modalContainer.classList.contains('switching'))
    return;

  if (modalWrapper.classList.contains('modal-open') && loginContent.classList.contains('active')) {
    switchContent(loginContent, signupContent);
  } else {
    signupContent.classList.add('active');
    loginContent.classList.remove('active');
  }
}

// Exported initialization function
export function initAuthModal() {
  // Select DOM elements after they've been injected
  modalWrapper = document.querySelector('.modal-wrapper');
  modalContainer = document.querySelector('.modal-container');
  signupContent = document.querySelector('.signup-content');
  loginContent = document.querySelector('.login-content');
  authScrollContainer = document.querySelector('#main-scroll') || document.body;

  if (!modalWrapper || !modalContainer || !signupContent || !loginContent) {
    console.error('Auth modal elements not found');
    return;
  }

  // Setup auth trigger buttons
  document.querySelectorAll('.auth-trigger').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      showLogin();
      openModal();
    });
  });

  document.querySelectorAll('.signup-trigger').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      showSignup();
      openModal();
    });
  });

  // Setup modal close button
  document.querySelectorAll('.modal-close-icon').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  // Setup content switching links
  document.querySelectorAll('.switch-to-signup').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      showSignup();
    });
  });

  document.querySelectorAll('.switch-to-login').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      showLogin();
    });
  });

  // Password eye icon toggle
  const loginPassIcon = document.querySelector('.login-password-icon');
  let clicked = false;

  if (loginPassIcon) {
    loginPassIcon.addEventListener('click', () => {
      clearNode(loginPassIcon);
      loginPassIcon.appendChild(clicked ? buildEyeClosedSvg() : buildEyeOpenSvg());
      clicked = !clicked;
    });
  }

  // Tab switching
  document.querySelectorAll('.login-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.login-tab').forEach((t) => t.classList.remove('login-tab-active'));
      tab.classList.add('login-tab-active');

      const target = tab.dataset.tab;
      if (target === 'password') {
        document.querySelector('.login-tab-password').style.display = '';
        document.querySelector('.login-tab-phone').style.display = 'none';
      } else {
        document.querySelector('.login-tab-password').style.display = 'none';
        document.querySelector('.login-tab-phone').style.display = '';
      }
    });
  });
}
