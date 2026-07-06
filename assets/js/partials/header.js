// Static header data
const HEADER_DATA = {
  logo: 'https://lzd-img-global.slatic.net/us/domino/3b870cb043c7f8a9741cbf66329e294e.png',
  logoAlt: 'Daraz.pk',
  searchPlaceholder: 'Search in Daraz',
  navLinks: [
    { text: 'SAVE MORE ON APP', href: '/' },
    { text: 'SELL ON DARAZ', href: '/' },
    { text: 'HELP & SUPPORT', href: '/' },
    { text: 'LOGIN', href: '/', class: 'auth-trigger' },
    { text: 'SIGN UP', href: '/', class: 'signup-trigger' },
    { text: 'زبان تبدیل کریں', href: '/', lang: 'ur', dir: 'rtl' }
  ]
};

const cartIconSvg = `<svg width="30" height="30" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path fill-rule="evenodd" clip-rule="evenodd" d="M4.51345 5H1.33325V3H6.15306L7.21972 8.33333H30.5315L27.5012 25H8.51345L4.51345 5ZM7.61972 10.3333L10.1531 23H25.832L28.135 10.3333H7.61972Z" fill="white" />
  <path d="M11.9999 28C11.9999 28.7364 11.403 29.3333 10.6666 29.3333C9.93021 29.3333 9.33325 28.7364 9.33325 28C9.33325 27.2636 9.93021 26.6667 10.6666 26.6667C11.403 26.6667 11.9999 27.2636 11.9999 28Z" fill="white" />
  <path d="M25.3333 29.3333C26.0696 29.3333 26.6666 28.7364 26.6666 28C26.6666 27.2636 26.0696 26.6667 25.3333 26.6667C24.5969 26.6667 23.9999 27.2636 23.9999 28C23.9999 28.7364 24.5969 29.3333 25.3333 29.3333Z" fill="white" />
</svg>`;

const logoSvgMobile = `<svg class="logo-img-mobile" width="32" height="32" viewBox="0 0 185 315" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M177.772 46.4648L99.6753 1.46926C95.7295 -0.803821 92.4985 1.0603 92.4985 5.60645V103.834L7.17685 152.995C3.23101 155.268 0 160.851 0 165.407V255.388C0 259.934 3.23101 265.527 7.17685 267.8L85.274 312.795C89.2198 315.068 95.6819 315.068 99.6372 312.795L177.734 267.8C181.68 265.527 184.911 259.944 184.911 255.388L184.959 58.8763C184.959 54.3302 181.728 48.7473 177.772 46.4648ZM171.635 157.712L142.832 174.299C138.886 176.572 132.424 180.3 128.469 182.574L99.6753 199.16C95.7295 201.433 92.4985 199.569 92.4985 195.023V153.566V103.834L128.478 124.558C132.424 126.831 138.886 130.559 142.841 132.832L171.644 149.419C175.58 151.711 175.58 155.43 171.635 157.712Z" fill="#fff"/>
</svg>`;

export function getHeaderTopHtml(product) {
  const headMainClass = product ? 'head-main product-header' : 'head-main';
  const searchClass = product ? 'position-relative' : 'position-relative overflow-hidden';
  const hotKeywords = product ? '\n          <div class="hot-keywords-container d-flex"></div>' : '';

  const logo = HEADER_DATA.logo;
  const logoAlt = HEADER_DATA.logoAlt;
  const searchPlaceholder = HEADER_DATA.searchPlaceholder;

  // Build nav links
  const navLinks = HEADER_DATA.navLinks.map(link => {
    const attrs = [];
    if (link.class) attrs.push(`class="${link.class}"`);
    if (link.lang) attrs.push(`lang="${link.lang}"`);
    if (link.dir) attrs.push(`dir="${link.dir}"`);
    return `<a href="${link.href}" ${attrs.join(' ')}>${link.text}</a>`;
  }).join('\n');

  const html = `
      <div class="d-flex justify-content-end align-items-end head-top m-auto">
        <button class="head-top-burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="head-top-links">
          <span></span>
          <span></span>
          <span></span>
        </button>
        <div class="head-top-links" id="head-top-links">
          ${navLinks}
        </div>
      </div>
      <div class="d-flex align-items-end ${headMainClass} m-auto">
        <button class="head-main-burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="head-top-links">
          <span></span>
          <span></span>
          <span></span>
        </button>
        <a href="/" class="nav-logo">
          <img src="${logo}" alt="${logoAlt}" class="logo-img logo-img-desktop" />
          ${logoSvgMobile}
        </a>
        <div class="head-search ${searchClass}">
          <input type="search" readonly placeholder="${searchPlaceholder}" />
          <a href="/" class="search-button end-0 position-absolute"></a>${hotKeywords}
        </div>
        <a href="/" class="header-cart">
          ${cartIconSvg}
        </a>
      </div>`;

  if (!product) {
    return html.split('\n').map(line => line.length ? '  ' + line : line).join('\n');
  }
  return html;
}