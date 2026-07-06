import { getSiteData } from '../site-data.js';
import { htmlToFragment } from '../template-utils.js';

// Static footer data for specific sections
const FOOTER_APP_DOWNLOAD = {
  icon: 'https://img.lazcdn.com/us/domino/e07f9602-da7e-4d31-9c4f-df69a2e95325_PK-60-60.png',
  iconAlt: 'Download App',
  title: 'Happy Shopping',
  subtitle: 'Download App',
  stores: [
    {
      src: 'https://img.lazcdn.com/us/domino/2db6633b-c83c-48b7-9f7d-1262ee87cc80_PK-126-42.png',
      alt: 'Apple App Download',
      href: '/'
    },
    {
      src: 'https://img.lazcdn.com/us/domino/4812f06f-072d-45be-a930-640edf4caeee_PK-126-42.png',
      alt: 'Android App Download',
      href: '/'
    },
    {
      src: 'https://img.lazcdn.com/us/domino/7d216fe8-1bac-4ac9-81d3-072a9fbf32fc_PK-126-42.png',
      alt: 'Huawei App Download',
      href: '/'
    }
  ]
};

const FOOTER_PAYMENT_METHODS = [
  { src: 'https://img.lazcdn.com/us/domino/ee9913f8-8258-4382-b97e-e2047ce93012_PK-139-84.png', alt: 'cod' },
  { src: 'https://img.lazcdn.com/us/domino/78355368-8518-4b88-9f8e-e5751ee0863a_PK-140-84.png', alt: 'visa' },
  { src: 'https://img.lazcdn.com/us/domino/5ba8a652-1445-45cb-a2a5-ed6043004243_PK-63-48.png', alt: 'ms' },
  { src: 'https://img.lazcdn.com/us/domino/dd8e0447-8052-44f3-8ab2-b24c56a2491f_PK-139-84.png', alt: 'easy-pay' },
  { src: 'https://img.lazcdn.com/us/domino/e5c3cd93-b796-410f-9bfd-fbfdaa055149_PK-144-84.png', alt: 'daraz-wallet' },
  { src: 'https://img.lazcdn.com/us/domino/56915ba8-b2c0-4caf-b3a1-7e0f3d2d45cf_PK-139-84.png', alt: 'jazz-cash' },
  { src: 'https://img.lazcdn.com/us/domino/75489476-3c86-44ed-bf81-8b0579d56e1c_PK-139-84.png', alt: 'union-pay-mm' },
  { src: 'https://img.lazcdn.com/us/domino/6668ff96-bf9a-40bd-8ce4-f7f7c0bee385_PK-144-84.png', alt: 'hbl' },
  { src: 'https://img.lazcdn.com/us/domino/7237a412-04cc-4571-a200-44f6f847a9da_PK-144-84.png', alt: 'easy-monthly-installments' }
];

const FOOTER_VERIFIED_BY = {
  src: 'https://img.drz.lazcdn.com/g/tps/imgextra/i4/O1CN01ZaMORP1I3qlBom0V2_!!6000000000838-2-tps-73-41.png',
  alt: 'Daraz'
};

const FOOTER_COUNTRIES = [
  { code: 'pk', name: 'Pakistan', flag: 'https://img.lazcdn.com/us/domino/1fe7d756-2469-4d8e-82b2-d5eb7cbad875_PK-84-84.png' },
  { code: 'bd', name: 'Bangladesh', flag: 'https://img.lazcdn.com/us/domino/05a4ef2c-095c-407d-9295-aa45b5412de0_PK-84-84.png' },
  { code: 'lk', name: 'Sri Lanka', flag: 'https://img.lazcdn.com/us/domino/5536488d-c32a-44eb-8307-ed6651d907da_PK-84-84.png' },
  { code: 'mm', name: 'Myanmar', flag: 'https://img.lazcdn.com/us/domino/8896f696-b36f-4cb1-8576-2e86eed05046_PK-84-84.png' },
  { code: 'np', name: 'Nepal', flag: 'https://img.lazcdn.com/us/domino/39f7f111-619f-47cd-993c-a551aaed15fd_PK-86-86.png' }
];

const FOOTER_FOLLOW_US = [
  {
    platform: 'facebook',
    src: 'https://img.lazcdn.com/g/tps/imgextra/i3/O1CN01Wdetn224xMIRNihao_!!6000000007457-2-tps-34-34.png',
    alt: 'facebook',
    href: '/'
  },
  {
    platform: 'x',
    src: 'https://img.lazcdn.com/us/domino/53d2eeea-55ed-4da7-99d6-31f9814b8e3e_PK-75-76.png',
    alt: 'X',
    href: '/'
  },
  {
    platform: 'instagram',
    src: 'https://img.lazcdn.com/us/domino/f03a43e7-3655-4049-8c12-b1614ac2a2d4_PK-75-76.png',
    alt: 'instagram',
    href: '/'
  },
  {
    platform: 'youtube',
    src: 'https://img.lazcdn.com/us/domino/6bf9555a-40ae-466d-a756-907f70aa3461_PK-76-76.png',
    alt: 'youtube',
    href: '/'
  }
];

function buildSectionLinks(links) {
  return links.map(link => {
    if (link.href === null) {
      return `<li class="footer-li"><span>${link.text}</span></li>`;
    }
    return `<li class="footer-li"><a href="${link.href}">${link.text}</a></li>`;
  }).join('');
}

function buildAppStores(stores) {
  return stores.map(store => `
    <a class="pull-left ${store.alt.toLowerCase().includes('apple') ? 'icon-appStore-footer icon-appstore-footer' : store.alt.toLowerCase().includes('android') ? 'icon-android-footer icon-appstore-footer' : 'icon-huawei-footer'}" href="${store.href}">
      <img loading="lazy" src="${store.src}" alt="${store.alt}" />
    </a>
  `).join('');
}

function buildPaymentMethods(methods) {
  return methods.map(method => `
    <span class="site-icon-payment site-icon-payment-brand">
      <img loading="lazy" src="${method.src}" alt="${method.alt}" />
    </span>
  `).join('');
}

function buildTopCategories(categories, marginClass = 'footer-categoty-margin', half = 'all') {
  let html = '';
  const entries = Object.entries(categories);
  
  // Find the index of "WOMEN'S FASHION" - that's where the split should be
  const splitIndex = entries.findIndex(([title]) => title === "WOMEN'S FASHION");
  
  let categoriesToRender = entries;
  if (half === 'first') {
    // First column: everything before WOMEN'S FASHION
    categoriesToRender = entries.slice(0, splitIndex);
  } else if (half === 'second') {
    // Second column: WOMEN'S FASHION and everything after
    categoriesToRender = entries.slice(splitIndex);
  }
  
  for (const [title, items] of categoriesToRender) {
    html += `
      <div class="${marginClass}"></div>
      <h4 class="footer-title-small">
        <span class="footer-title-small">${title}</span>
      </h4>
      ${items.map((item, idx) => `<a class="footer-category-tag" href="/">${item}</a>${idx < items.length - 1 ? ' , ' : ''}`).join('')}
    `;
  }
  return html;
}

function buildCountries(countries) {
  return countries.map(country => `
    <a class="footer-country footer-country-with-text" href="/">
      <img loading="lazy" class="footer-country-image" src="${country.flag}" alt="${country.code}" />
      <span class="footer-country-text">${country.name}</span>
    </a>
  `).join('');
}

function buildFollowUs(platforms) {
  return platforms.map(platform => `
    <a class="site-follow-us-icon site-follow-us-icon-brand" href="${platform.href}">
      <img loading="lazy" src="${platform.src}" alt="${platform.alt}" />
    </a>
  `).join('');
}

function buildSeoContent(seo) {
  // Div 1: Title + subtitle
  let html = `
    <div class="footer-about footer-third-new">
      <h1 class="footer-title">${seo.title}</h1>
      <p>${seo.subtitle}</p>
    </div>
  `;

  // Div 2: Empty
  html += `<div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>`;

  // Div 3: Intro content (no title)
  html += `<div class="footer-about footer-third-new"><h3 class="footer-title"></h3>${seo.sections[0].content}</div>`;

  // Div 4: Empty
  html += `<div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>`;

  // Div 5: Empty
  html += `<div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>`;

  // Div 6: "What Makes Us Different" section with title + points
  const section1 = seo.sections[1];
  let section1Html = `<h3 class="footer-title">${section1.title}</h3>`;
  section1.points.forEach((point, idx) => {
    section1Html += `<b>${point.heading}</b><br />${point.text}`;
    if (idx < section1.points.length - 1) {
      section1Html += `<br /><br />`;
    }
  });
  html += `<div class="footer-about footer-third-new">${section1Html}</div>`;

  // Div 7: Empty
  html += `<div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>`;

  // Div 8: Empty
  html += `<div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>`;

  // Div 9: Additional points without title
  const section2 = seo.sections[2];
  let section2Html = '<h3 class="footer-title"></h3>';
  section2.points.forEach((point, idx) => {
    section2Html += `<b>${point.heading}</b><br />${point.text}`;
    if (idx < section2.points.length - 1) {
      section2Html += `<br /><br />`;
    }
  });
  html += `<div class="footer-about footer-third-new">${section2Html}</div>`;

  // Div 10: Empty
  html += `<div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>`;

  return html;
}

export async function getFooterHtml(includeThirdSection) {
  const data = await getSiteData();
  if (!data || !data.footer) {
    return getFallbackFooter(includeThirdSection);
  }

  const f = data.footer;
  const seo = f.seoContent || {};

  // Build sections (dynamic - from JSON)
  const sectionsHtml = f.sections ? f.sections.map(section => `
    <div class="footer-width-25">
      <h3 class="footer-title">${section.title}</h3>
      <ul class="footer-list">
        ${buildSectionLinks(section.links)}
      </ul>
    </div>
  `).join('') : '';

  // Build app download (static - from constant)
  const appDownloadHtml = `
    <div class="footer-width-50">
      <div class="footer-app-downloads">
        <div class="footer-app-icon pull-left logo icon-logo-app-footer">
          <img loading="lazy" src="${FOOTER_APP_DOWNLOAD.icon}" alt="${FOOTER_APP_DOWNLOAD.iconAlt}" />
        </div>
        <div class="pull-left site-app-download-text">
          <div class="title">${FOOTER_APP_DOWNLOAD.title}</div>
          <div class="text">${FOOTER_APP_DOWNLOAD.subtitle}</div>
        </div>
        <div class="pull-left footer-app-stores">
          ${buildAppStores(FOOTER_APP_DOWNLOAD.stores)}
        </div>
      </div>
      <div class="clear"></div>
    </div>
  `;

  const paymentTitle = f.paymentMethodsTitle || 'Payment Methods';
  const verifiedTitle = f.verifiedByTitle || 'Verified by';

  // Build payment methods (static - from constant)
  const paymentHtml = `
    <div class="footer-width-32">
      <h3 class="footer-h3">${paymentTitle}</h3>
      <div class="payment-card-list payment-card-list-brand">
        ${buildPaymentMethods(FOOTER_PAYMENT_METHODS)}
      </div>
    </div>
  `;

  // Build verified by (static - from constant)
  const verifiedHtml = `
    <div class="footer-width-32">
      <h3 class="footer-h3">${verifiedTitle}</h3>
      <div class="footer-verified">
        <div class="footer-verified-left">
          <div class="footer-verified-item">
            <img loading="lazy" alt="${FOOTER_VERIFIED_BY.alt}" src="${FOOTER_VERIFIED_BY.src}" />
          </div>
        </div>
      </div>
    </div>
  `;

  // Build top categories - split in half between left and right columns (dynamic - from JSON)
  const categoriesLeftHtml = f.topCategories ? buildTopCategories(f.topCategories, 'footer-categoty-margin', 'first') : '';
  const categoriesRightHtml = f.topCategories ? buildTopCategories(f.topCategories, 'footer-tag-margin', 'second') : '';

  // Build countries (static - from constant)
  const countriesHtml = buildCountries(FOOTER_COUNTRIES);

  // Build follow us (static - from constant)
  const followUsHtml = buildFollowUs(FOOTER_FOLLOW_US);

  // Build SEO content - use hardcoded HTML if seoContent is boolean true (for pixel-perfect match)
  const seoHtml = includeThirdSection && seo === true 
    ? getHardcodedSeoContent() 
    : (includeThirdSection && seo.sections ? buildSeoContent(seo) : '');

  function getHardcodedSeoContent() {
    return `
      <div class="footer-about footer-third-new">
        <h1 class="footer-title">How Daraz Transformed Online Shopping in Pakistan</h1>
        <p>How Daraz Transformed Online Shopping in Pakistan</p>
      </div>
      <div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>
      <div class="footer-about footer-third-new"><h3 class="footer-title"></h3>Daraz first made waves in Pakistan's e-commerce market after its introduction in 2012. We have since grown to become Pakistan's largest platform for online shopping with a network spread across Asia in Pakistan, Bangladesh, Sri Lanka, Myanmar, and Daraz.com.np. Our vision was to provide a safe, efficient online marketplace platform for vendors and customers across the country to come together. We started off exclusively as an online fashion retail platform and over the years expanded to become a complete one-stop solution for all your buying needs. Daraz prides itself on not being just another ecommerce venture in Asia. We work tirelessly to make sure that we provide users with the best online shopping experience and value for their purchases. Whether you shop online through our website or our online shopping mobile App, you can expect easy navigation, customized recommendations, and a smooth online shopping experience guaranteed.</div>
      <div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>
      <div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>
      <div class="footer-about footer-third-new"><h3 class="footer-title">What Makes Us Different from Other Online Shopping Platforms?</h3><b>Select from the Largest Online Marketplace in Pakistan</b><br />With over 15 million products to select from, Daraz offers its customers the most comprehensive listing of products in the country. Whether you're looking for electronics, apparel, appliances, or groceries – there is something for everyone.<br /><br /><b>Hassle Free Delivery </b><br />Online shopping is only as good as its execution and Daraz promises hassle free delivery right from the moment you order to when your package is dropped at your door. We cater to both major and smaller cities alike, and give you the choice to track your package as it makes its way to you so you always know your order status. If you are unsatisfied with any aspect of your order, we have a simple 7-day return or exchange policy.<br /><br /><b>Payment Options to Suit Every Style </b><br />You can choose to pay through a credit/debit card, opt for cash on delivery or even go for EMI (easy monthly instalments). You can also avail exclusive offers by downloading Daraz Wallet – a closed loop digital wallet that offers you a secure, easy way to make payments. We also have easypaisa &amp; jazzcash payment method for our customers' ease <br /><br /><b>Shop from Verified Vendors </b><br />Daraz understands that online shopping in Pakistan comes with its fair share of risks. This is why with Daraz Marketplace and Daraz Mall customers have the security of choosing from verified vendors and brands from Karachi, Lahore, Islamabad and all across Pakistan. Now you'll never have to second guess authenticity because Daraz makes sure to do it for you!</div>
      <div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>
      <div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>
      <div class="footer-about footer-third-new"><h3 class="footer-title"></h3><b>Shop Around the World with Daraz Global Collection </b><br />International sellers and local convenience come together with Daraz Global collection. Get the chance to shop online from vendors around the world without leaving the Daraz website. Featuring thousands of novelty gadgets and accessories, Daraz Global Collection offers you a selection of products that you won't find anywhere else when you're online shopping in Pakistan.<br /><br /><b>Avail Exclusive Discounts, Offers, and Promotions </b><br />Online shopping with Daraz means you get the chance to avail exclusive online-only promotional packages as well as discount vouchers from our vendors when you shop from their pages. Our flash sales give you customized product offers all curated with the help of our advanced AI technology so you always have deals you'll actually be interested in! <br /><br /><b>Buy Value, not Just Goods with Daraz Care </b><br />Daraz does not just cater online shopping in Pakistan but also aims to simplify the way you give back to society. With charities spanning across sectors of education, health care, environmental preservation, and shelters, you can choose to make a big difference with a few, simple clicks.<br /><br /><b>Simplify Corporate Purchases </b><br />Who says corporate purchases need to be a complicated affair? When you opt for Daraz Corporate, you get an efficient and transparent solution for your business' bulk purchasing needs. We're proud to be working with some of the most prestigious organizations in Pakistan across a number of different industries.</div>
      <div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>
    `;
  }

  const footerOpen = `
    <footer class="desktop-footer">
      <div class="footer-first">
        <div class="footer-inner">
          ${sectionsHtml}
          ${appDownloadHtml}
        </div>
      </div>

      <div class="footer-second">
        <div class="footer-inner">
          ${paymentHtml}
          ${verifiedHtml}
        </div>
      </div>
`;

  const topCatsTitle = f.topCategoriesTitle || 'Top Categories & Brands';

  const footerThird = `
      <div class="footer-third">
        <div class="footer-inner">
          <div class="footer-width-50 footer-left">
            ${seoHtml}
          </div>

          <div class="footer-width-25">
            <div class="footer-top-category footer-category-left">
              <h3 class="footer-title">${topCatsTitle}</h3>
              ${categoriesLeftHtml}
              <div class="footer-categoty-border"></div>
            </div>
          </div>
          <div class="footer-width-25">
            <div class="footer-top-category footer-category-right">
              ${categoriesRightHtml}
            </div>
          </div>
        </div>
      </div>
`;

  const darazIntlTitle = f.darazInternationalTitle || 'Daraz International';
  const followUsTitle = f.followUsTitle || 'Follow Us';
  const copyright = f.copyright || '© Daraz 2026';

  const footerClose = `
      <div class="footer-fourth">
        <div class="footer-inner">
          <div class="footer-width-50">
            <h3 class="footer-title">${darazIntlTitle}</h3>
            <div class="footer-venture-list">
              ${countriesHtml}
            </div>
          </div>
          <div class="footer-width-25">
            <h3 class="footer-title">${followUsTitle}</h3>
            <div class="site-follow-us-icon-list">
              ${followUsHtml}
            </div>
          </div>
          <div class="footer-width-25">
            <div class="footer-copyright">${copyright}</div>
          </div>
        </div>
      </div>
    </footer>
`;

  return includeThirdSection ? footerOpen + footerThird + footerClose : footerOpen + footerClose;
}

function getFallbackFooter(includeThirdSection) {
  return `
    <footer class="desktop-footer">
      <div class="footer-first">
        <div class="footer-inner">
          <p>Loading...</p>
        </div>
      </div>
    </footer>
  `;
}