import { getSiteData } from '../site-data.js';

function buildTopCategories(categories, marginClass = 'footer-categoty-margin', half = 'all') {
  let html = '';
  const entries = Object.entries(categories);
  
  const splitIndex = entries.findIndex(([title]) => title === "WOMEN'S FASHION");
  
  let categoriesToRender = entries;
  if (half === 'first') {
    categoriesToRender = entries.slice(0, splitIndex);
  } else if (half === 'second') {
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

function buildSeoContent(seo) {
  let html = `
    <div class="footer-about footer-third-new">
      <h1 class="footer-title">${seo.title}</h1>
      <p>${seo.subtitle}</p>
    </div>
  `;

  html += `<div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>`;
  html += `<div class="footer-about footer-third-new"><h3 class="footer-title"></h3>${seo.sections[0].content}</div>`;
  html += `<div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>`;
  html += `<div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>`;

  const section1 = seo.sections[1];
  let section1Html = `<h3 class="footer-title">${section1.title}</h3>`;
  section1.points.forEach((point, idx) => {
    section1Html += `<b>${point.heading}</b><br />${point.text}`;
    if (idx < section1.points.length - 1) {
      section1Html += `<br /><br />`;
    }
  });
  html += `<div class="footer-about footer-third-new">${section1Html}</div>`;

  html += `<div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>`;
  html += `<div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>`;

  const section2 = seo.sections[2];
  let section2Html = '<h3 class="footer-title"></h3>';
  section2.points.forEach((point, idx) => {
    section2Html += `<b>${point.heading}</b><br />${point.text}`;
    if (idx < section2.points.length - 1) {
      section2Html += `<br /><br />`;
    }
  });
  html += `<div class="footer-about footer-third-new">${section2Html}</div>`;
  html += `<div class="footer-about footer-third-new"><h3 class="footer-title"></h3></div>`;

  return html;
}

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

export async function getFooterThirdSectionHtml(includeThirdSection) {
  if (!includeThirdSection) {
    return '';
  }

  const data = await getSiteData();
  if (!data || !data.footer) {
    return '';
  }

  const f = data.footer;
  const seo = f.seoContent || {};

  const categoriesLeftHtml = f.topCategories ? buildTopCategories(f.topCategories, 'footer-categoty-margin', 'first') : '';
  const categoriesRightHtml = f.topCategories ? buildTopCategories(f.topCategories, 'footer-tag-margin', 'second') : '';

  const seoHtml = seo === true 
    ? getHardcodedSeoContent() 
    : (seo.sections ? buildSeoContent(seo) : '');

  const topCatsTitle = f.topCategoriesTitle || 'Top Categories & Brands';

  return `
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
}
