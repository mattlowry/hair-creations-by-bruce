import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SERVICES, PRICING_CATEGORIES } from './data_services.mjs';
import { LOCATIONS, GUIDES } from './data_locations_guides.mjs';

const ROOT_DIR = fileURLToPath(new URL('.', import.meta.url));
const SITE_URL = 'https://haircreationsbybruce.com';
// The rebuilt site is currently shared on its public Vercel production domain.
const SHARE_ORIGIN = 'https://hair-creations-by-bruce.vercel.app';
const STUDIO_CARD = '/assets/images/chairside-social.jpg';
const GMB_SHARE_URL = 'https://share.google/ScWClGImdYNKcHbtd';
const GOOGLE_MAPS_URL = 'https://goo.gl/maps/mfuqkS9FENGV3swc8';
const TODAY_ISO = '2026-12-12';

/**
 * Compute relative path from a page at `fromRelPath` (e.g. 'services/hair-extensions.html')
 * to a root-relative path `targetRootPath` (e.g. '/assets/css/styles.css' or '/index.html')
 */
function toRel(fromRelPath, targetRootPath) {
  if (
    targetRootPath.startsWith('http://') ||
    targetRootPath.startsWith('https://') ||
    targetRootPath.startsWith('mailto:') ||
    targetRootPath.startsWith('tel:') ||
    targetRootPath.startsWith('#')
  ) {
    return targetRootPath;
  }
  const [cleanTarget, hashPart] = targetRootPath.split('#');
  const fromDir = path.dirname(fromRelPath);
  const targetClean = cleanTarget.replace(/^\//, '');
  let rel = path.relative(fromDir === '.' ? '' : fromDir, targetClean);
  if (!rel) rel = path.basename(targetClean);
  rel = rel.split(path.sep).join('/');
  return hashPart ? `${rel}#${hashPart}` : rel;
}

function renderLayout({
  relPath,
  title,
  metaDescription,
  canonicalPath,
  ogImage = STUDIO_CARD,
  breadcrumbs = [],
  extraJsonLd = [],
  bodyHtml
}) {
  const canonicalUrl = `${SITE_URL}/${canonicalPath === 'index.html' ? '' : canonicalPath}`;
  const shareUrl = new URL(canonicalPath === 'index.html' ? '/' : canonicalPath, SHARE_ORIGIN).href;
  const ogImageUrl = new URL(ogImage, SHARE_ORIGIN).href;
  const studioCardAlt = 'A stylist trims chestnut hair beside the Hair Creations by Bruce crest and the words “Precision cuts. Bespoke color.”';

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': ['HairSalon', 'LocalBusiness'],
    '@id': `${SITE_URL}/#salon`,
    name: 'Hair Creations by Bruce',
    alternateName: 'Bruce @ Salon Dyanne — McLean House',
    description:
      'Independent Hair Salon, Color & Hair Extension Studio in McLean, VA with over 30 years of experience. Specializing in Remy hair extensions, Micro-Links, Micro-Fusion, Wella/Goldwell color, Brazilian Blowouts, Men’s Hair Systems & Toupees, Women’s Wigs, and In-Home/Facility visits.',
    url: `${SITE_URL}/`,
    telephone: '+1-571-213-3667',
    email: 'Sambru703@aol.com',
    priceRange: '$$',
    logo: `${SITE_URL}/assets/images/logo-emblem.jpg`,
    image: `${SITE_URL}/assets/images/hero-salon.jpg`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '6800 Fleetwood Rd, Suite 106',
      addressLocality: 'McLean',
      addressRegion: 'VA',
      postalCode: '22101',
      addressCountry: 'US'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 38.9339,
      longitude: -77.1773
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '06:00',
        closes: '15:00'
      }
    ],
    paymentAccepted: 'Cash, Credit Card, Visa, MasterCard, American Express, Discover',
    areaServed: LOCATIONS.map((l) => ({
      '@type': 'Place',
      name: l.city
    })),
    sameAs: [GMB_SHARE_URL, GOOGLE_MAPS_URL]
  };

  const breadcrumbSchema =
    breadcrumbs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: `${SITE_URL}/`
            },
            ...breadcrumbs.map((b, idx) => ({
              '@type': 'ListItem',
              position: idx + 2,
              name: b.label,
              item: `${SITE_URL}/${b.path === 'index.html' ? '' : b.path}`
            }))
          ]
        }
      : null;

  const allSchemas = [localBusinessSchema, ...(breadcrumbSchema ? [breadcrumbSchema] : []), ...extraJsonLd];

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />${relPath === '404.html' ? '\n  <base href="/" />' : ''}
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <meta name="description" content="${metaDescription.replace(/"/g, '&quot;')}" />
  <link rel="canonical" href="${canonicalUrl}" />
  <link rel="icon" type="image/png" href="${toRel(relPath, '/assets/images/favicon.png')}" />

  <!-- Preserved Search Console & Bing Verification Tokens from Original Domain -->
  <meta name="verify-v1" content="tOQf5ptsygEO2AEmrBvIQ2Vu2ywaOsI7cbP2m7M6GvU=" />
  <meta name="msvalidate.01" content="56788CEB12CDC90C5139E09CF7E0B12F" />

  <!-- Open Graph / Social Sharing -->
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${title.replace(/"/g, '&quot;')}" />
  <meta property="og:site_name" content="Hair Creations by Bruce" />
  <meta property="og:url" content="${shareUrl}" />
  <meta property="og:description" content="${metaDescription.replace(/"/g, '&quot;')}" />
  <meta property="og:image" content="${ogImageUrl}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${ogImageUrl}" />${ogImage === STUDIO_CARD ? `
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${studioCardAlt}" />
  <meta name="twitter:image:alt" content="${studioCardAlt}" />` : ''}
  <meta property="og:locale" content="en_US" />

  <!-- Google Fonts: Cormorant Garamond & Plus Jakarta Sans -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />

  <link rel="stylesheet" href="${toRel(relPath, '/assets/css/styles.css')}?v=studio-2" />
  <link rel="stylesheet" href="${toRel(relPath, '/assets/css/studio-pages.css')}?v=studio-2" />

  <!-- Structured Data (JSON-LD) -->
  <script type="application/ld+json">
${JSON.stringify(allSchemas, null, 2)}
  </script>
</head>
<body>
  <a href="#main-content" class="skip-link">Skip to main content</a>

  ${studioHeader(relPath)}
  <main id="main-content">
    ${bodyHtml}
  </main>
  ${studioFooter(relPath)}

  <script src="${toRel(relPath, '/assets/js/main.js')}?v=studio-2" defer></script>
</body>
</html>`.replace(/[ \t]+$/gm, '');
}

// ============================================================================
// Page Builders
// ============================================================================

const generatedPages = [];

function writePage(relPath, html) {
  const fullPath = path.join(ROOT_DIR, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, html, 'utf8');
  generatedPages.push(relPath);
}

// The homepage puts the film and studio navigation on a single backdrop.
function studioIcon(name) {
  const paths = {
    diagonal: 'M5 19 19 5M6 5h13v13',
    right: 'M3 12h18m-8-8 8 8-8 8',
    down: 'M12 3v18m-8-8 8 8 8-8',
    pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
    phone: 'M4 3h4l2 5-3 2c1.5 3 4 5.5 7 7l2-3 5 2v4c0 1-1 2-2 2C11 21 3 13 2 5c0-1 1-2 2-2Z',
  };
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}

function studioBrand(relPath) {
  return `<a class="studio-brand" href="${toRel(relPath, 'index.html')}" aria-label="Hair Creations by Bruce — Home">
    <img src="${toRel(relPath, 'assets/images/logo-medallion.png')}" alt="" width="58" height="58" />
    <span>Hair Creations <i>by Bruce</i></span>
  </a>`;
}

function studioHeader(relPath) {
  const links = [
    ['services.html', 'Services'], ['pricing.html', 'Pricing'], ['gallery.html', 'Lookbook'],
    ['about.html', 'About Bruce'], ['contact.html', 'Visit'], ['faq.html', 'Guides &amp; FAQ']
  ];
  return `<header class="studio-header">
    <div class="studio-width studio-bar">
      ${studioBrand(relPath)}
      <button id="mobile-menu-btn" class="studio-toggle" type="button" aria-controls="main-nav" aria-expanded="false" aria-label="Menu"><span></span><span></span></button>
      <nav id="main-nav" class="studio-nav" aria-label="Main navigation">
        ${links.map(([url, label]) => {
          const section = { services: 'services.html', locations: 'contact.html', guides: 'faq.html' }[relPath.split('/')[0]];
          const current = url === relPath ? ' aria-current="page"' : url === section ? ' aria-current="true"' : '';
          const mobile = url === 'faq.html' ? ' class="small-screen-link"' : '';
          return `<a href="${toRel(relPath, url)}"${current}${mobile}>${label}</a>`;
        }).join('')}
      </nav>
      <a class="studio-call" href="tel:+15712133667" aria-label="Call Bruce at (571) 213-3667">${studioIcon('phone')} (571) 213-3667</a>
    </div>
  </header>`;
}

function studioFooter(relPath) {
  return `<footer class="studio-footer">
    <div class="studio-width">
      ${['index.html', 'contact.html'].includes(relPath) ? '' : `
      <div class="studio-invite">
        <div>
          <h2>Visit <em>Bruce</em></h2>
          <a href="${GOOGLE_MAPS_URL}" target="_blank" rel="noopener">6800 Fleetwood Rd, Suite 106, McLean, VA ${studioIcon('diagonal')}</a>
          <p>Monday–Saturday, 6 am–3 pm by appointment</p>
        </div>
        <div class="studio-actions">
          <a class="studio-button" href="${toRel(relPath, 'contact.html')}">Book with Bruce ${studioIcon('diagonal')}</a>
          <a class="studio-text" href="tel:+15712133667">(571) 213-3667</a>
        </div>
      </div>`}
      <div class="studio-footline">
        ${studioBrand(relPath)}
        <nav aria-label="More from the studio">
          <a href="${toRel(relPath, 'services.html')}">All services</a>
          <a href="${toRel(relPath, 'pricing.html')}">Price list</a>
          <a href="${toRel(relPath, 'gallery.html')}">Lookbook</a>
          <a href="${toRel(relPath, 'about.html')}">About Bruce</a>
          <a href="${toRel(relPath, 'faq.html')}">Guides &amp; FAQ</a>
          <a href="${toRel(relPath, 'contact.html')}">Contact</a>
        </nav>
      </div>
      <details class="studio-areas">
        <summary>Serving Northern Virginia and Washington, DC</summary>
        <div>${LOCATIONS.map(l => `<a href="${toRel(relPath, `locations/${l.slug}.html`)}">${l.city}</a>`).join('')}</div>
      </details>
      <div class="studio-credits"><span>© 2008–2026 Hair Creations by Bruce</span><a href="${GMB_SHARE_URL}" target="_blank" rel="noopener">Google Business Profile ${studioIcon('diagonal')}</a></div>
    </div>
  </footer>`;
}

// Interior pages use the same crest, type and lighting as the film.
function pageHero(relPath, { label, title, image, alt = '', intro = '', actions = [], parent }) {
  return `<section class="portrait">
    <img src="${toRel(relPath, image)}" alt="${alt}" fetchpriority="high" />
    <div class="studio-width">
      <div class="portrait-copy">
        <p class="atelier-location">${parent ? `<a href="${toRel(relPath, parent[0])}">${parent[1]}</a><span>${label}</span>` : label}</p>
        <h1>${title}</h1>
        ${intro ? `<p class="portrait-intro">${intro}</p>` : ''}
        ${actions.length ? `<div class="studio-actions">${actions.map(([url, text], i) =>
          `<a class="${i ? 'studio-text' : 'studio-button'}" href="${toRel(relPath, url)}">${text}${i ? '' : studioIcon('diagonal')}</a>`
        ).join('')}</div>` : ''}
      </div>
    </div>
  </section>`;
}

const book = ['contact.html', 'Book with Bruce'];
const directions = [GOOGLE_MAPS_URL, 'Directions'];

function filterBar(label, filters) {
  return `<div class="filter-bar" role="group" aria-label="${label}">
    ${Object.entries({ all: 'All', ...filters }).map(([key, text]) =>
      `<button type="button" data-filter-btn="${key}" aria-pressed="${key === 'all'}">${text}</button>`
    ).join('')}
  </div>`;
}

function guideLinks(relPath) {
  const guides = GUIDES.filter(g => relPath !== `guides/${g.slug}.html`);
  return `<aside class="sidebar-sticky">
    <h2>Client guides</h2>
    <ul class="side-list">${guides.map(g => `
      <li><a href="${toRel(relPath, `guides/${g.slug}.html`)}">${g.shortTitle} ${studioIcon('diagonal')}</a></li>`).join('')}
      ${relPath === 'faq.html' ? '' : `<li><a href="../faq.html">All questions ${studioIcon('diagonal')}</a></li>`}
    </ul>
  </aside>`;
}

const priceGroups = {
  'cuts-styling': 'Cuts & styling',
  'color-highlights': 'Color & highlights',
  'extensions-systems': 'Extensions, wigs & hair systems',
  'smoothing-texture': 'Texture & home visits'
};

const featured = new Map([
  ['womens-haircuts-blowouts', 'Cuts & blowouts'],
  ['balayage-highlights-ombre', 'Balayage & highlights'],
  ['hair-extensions', 'Hair extensions'],
  ['mens-haircuts-grooming', 'Men’s grooming']
]);
const orderedServices = [
  ...Array.from(featured.keys(), slug => SERVICES.find(service => service.slug === slug)),
  ...SERVICES.filter(service => !featured.has(service.slug))
];

function buildHomePage() {
  const relPath = 'index.html';
  const servicePhotos = orderedServices.map(service => `
    <li>
      <a href="services/${service.slug}.html">
        <img src="${toRel(relPath, service.heroImage)}" alt="" loading="lazy" width="640" height="800" />
        <span>${featured.get(service.slug) || service.shortTitle} ${studioIcon('diagonal')}</span>
      </a>
    </li>`).join('');
  const menu = PRICING_CATEGORIES.map((category, index) => `
    <details${index === 0 ? ' open' : ''}>
      <summary>${priceGroups[category.id] || category.title}</summary>
      <ul>${category.items.map(item => `
        <li><a href="${toRel(relPath, item.link)}">${item.name}</a><span>${item.price}</span></li>`).join('')}
      </ul>
    </details>`).join('');

  const bodyHtml = `
    <section class="atelier" aria-labelledby="atelier-title">
      <div class="atelier-film">
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcset="assets/film/chairside-title.webp?v=hand-release" />
          <img srcset="assets/film/chairside-mobile.webp?v=hand-release 720w, assets/film/chairside.webp?v=hand-release 1200w" sizes="(max-width: 48rem) 100vw, 72vw" src="assets/film/chairside.webp?v=hand-release" alt="" width="1200" height="800" fetchpriority="high" />
        </picture>
        <video id="atelier-film" data-src="assets/film/chairside.mp4?v=hand-release" data-mobile-src="assets/film/chairside-mobile.mp4?v=hand-release" muted loop playsinline preload="none" aria-hidden="true"></video>
      </div>
      <div class="studio-width atelier-inner">
        <div class="atelier-copy">
          <p class="atelier-location">Private hair studio <span>McLean, VA</span></p>
          <h1 id="atelier-title">Precision cuts.<br><em>Bespoke color.</em></h1>
          <p class="atelier-intro">One-on-one appointments with Bruce for cuts, dimensional color and custom hair extensions.</p>
          <div class="studio-actions">
            <a class="studio-button" href="contact.html">Book with Bruce ${studioIcon('diagonal')}</a>
            <a class="studio-text" href="#Pricing">View pricing</a>
          </div>
        </div>
        <div class="atelier-info">
          <a href="${GOOGLE_MAPS_URL}" target="_blank" rel="noopener">${studioIcon('pin')} 6800 Fleetwood Rd, Suite 106</a>
          <span>${studioIcon('clock')} Mon–Sat, 6 am–3 pm</span>
          <a class="studio-down" href="#Services" aria-label="Explore services">${studioIcon('down')}</a>
        </div>
      </div>
    </section>

    <section id="Services" class="studio-width studio-section">
      <div class="services-top">
        <h2>Signature services</h2>
        <a class="studio-text" href="services.html">All services ${studioIcon('diagonal')}</a>
        <div class="rail-controls" hidden>
          <button type="button" aria-label="Previous services" aria-controls="service-photos">${studioIcon('right')}</button>
          <button type="button" aria-label="Next services" aria-controls="service-photos">${studioIcon('right')}</button>
        </div>
      </div>
      <ul id="service-photos">${servicePhotos}</ul>
    </section>

    <section id="About" class="studio-width studio-pair studio-section">
      <div class="studio-portraits">
        <img src="assets/images/studio-craftsmanship.jpg" width="680" height="780" loading="lazy" alt="A section of hair held between the stylist’s fingers for a precise cut" />
        <img src="assets/images/color-bar-products.jpg" width="360" height="400" loading="lazy" alt="Freshly mixed color and brushes at the salon" />
      </div>
      <div class="studio-story">
        <h2>In Bruce’s chair</h2>
        <p>How do you wear your hair on a busy morning? How often do you want to come back for color? Those details help Bruce choose where to cut a layer or place a highlight.</p>
        <p>For over 30 years, Bruce has worked with clients across McLean and Fairfax. At Salon Dyanne, he handles every step of your appointment himself, from the consultation to the final blowout.</p>
        <a class="studio-text" href="about.html">Meet Bruce ${studioIcon('diagonal')}</a>
      </div>
    </section>

    <section id="Pricing" class="studio-menu">
      <div class="studio-width studio-section studio-pair">
        <div class="studio-story">
          <h2>Studio pricing</h2>
          <p>Considering extensions, a hair system or a color correction? Start with a complimentary consultation for a personalized quote.</p>
          <a href="pricing.html" class="studio-text">Full price list ${studioIcon('diagonal')}</a>
        </div>
        <div class="studio-prices">${menu}</div>
      </div>
    </section>

    <section id="extensions" class="studio-width studio-section studio-pair">
      <div class="studio-story">
        <h2>Extensions &amp;<br>hair systems</h2>
        <p>Bring your own hair or ask Bruce to match the shade, texture and length of your natural hair. He fits Remy extensions, custom hair systems and wigs in a private setting.</p>
        <div class="studio-links">
          <a class="studio-text" href="services/hair-extensions.html">Explore extensions ${studioIcon('diagonal')}</a>
          <a class="studio-text" href="services/mens-hair-systems-toupees.html">Men’s hair systems ${studioIcon('diagonal')}</a>
          <a class="studio-text" href="services/womens-wigs-hairpieces.html">Wigs &amp; hairpieces ${studioIcon('diagonal')}</a>
        </div>
      </div>
      <img class="studio-photo" src="assets/images/spotlight-extensions-atelier.jpg" alt="Remy hair wefts in shades of blonde, brown and black" loading="lazy" width="740" height="580" />
    </section>

    <section id="Visit" class="studio-visit">
      <div class="studio-width studio-section studio-pair">
        <img class="studio-photo" src="assets/images/hero-salon.jpg" alt="Salon chair beside a sunlit window" loading="lazy" width="720" height="600" />
        <div class="studio-story">
          <h2>Visit the studio</h2>
          <p>Bruce at Salon Dyanne, McLean House<br>6800 Fleetwood Road, Suite 106<br>McLean, VA 22101</p>
          <p>Monday–Saturday, 6 am–3 pm by appointment.<br>Surface parking is available at the building.</p>
          <div class="studio-actions">
            <a href="contact.html" class="studio-button">Book with Bruce ${studioIcon('diagonal')}</a>
            <a class="studio-text" href="${GOOGLE_MAPS_URL}" target="_blank" rel="noopener">Directions ${studioIcon('diagonal')}</a>
          </div>
          <div class="studio-links">
            <a href="tel:+15712133667">(571) 213-3667</a>
            <a href="mailto:Sambru703@aol.com">Sambru703@aol.com</a>
            <a href="services/home-facility-mobile-hairstylist.html">Home &amp; facility visits</a>
          </div>
        </div>
      </div>
    </section>
    <script src="assets/js/atelier-hero.js?v=studio-2" defer></script>`;


  writePage(
    relPath,
    renderLayout({
      relPath,
      title: 'Hair Creations by Bruce | Hair Salon, Color & Extensions in McLean, VA',
      metaDescription:
        'Hair Creations by Bruce in McLean, VA (6800 Fleetwood Rd Suite 106). Over 30 years experience in precision haircuts ($45–$85), Wella/Goldwell color, Remy hair extensions, Brazilian Blowouts & men’s hair systems. Open 6am–3pm Mon–Sat.',
      canonicalPath: 'index.html',
      bodyHtml
    })
  );
}

// 2. ABOUT PAGE (`about.html`)
function buildAboutPage() {
  const relPath = 'about.html';
  const bodyHtml = `
    ${pageHero(relPath, {
      label: 'Private hair studio · McLean, VA', title: 'Meet <em>Bruce</em>',
      image: 'assets/images/studio-craftsmanship.jpg', alt: 'A precise scissor cut in progress',
      intro: 'For more than 30 years, Bruce has worked one-on-one with clients across McLean, Fairfax and the Washington area.',
      actions: [book, ['services.html', 'All services']]
    })}
    <section class="studio-width studio-section studio-pair">
      <div class="studio-portraits">
        <img src="assets/images/hero-salon.jpg" alt="A styling chair in the sunlit studio" loading="lazy" />
        <img src="assets/images/about-studio-detail.jpg" alt="" loading="lazy" />
      </div>
      <div class="studio-story">
        <h2>One stylist, from start to finish</h2>
        <p>A cut starts with a conversation about how your hair falls, how you wear it and how much time you want to spend styling it each morning.</p>
        <p>At Salon Dyanne in McLean House, Bruce reserves time for one client at a time. He handles every step himself, from mixing your color and placing each foil to the final blowout.</p>
        <p>Bruce welcomes LGBTQ+ guests and is a longtime advocate for human rights. Every appointment is private.</p>
      </div>
    </section>
    <section class="studio-menu studio-section">
      <div class="studio-width studio-pair">
        <div class="studio-story">
          <h2>Color, length &amp; texture</h2>
          <p>Bruce works with Wella, Goldwell, L’Oréal Professionnel and Redken, including gentle color options. For added length or fullness, he fits micro-links, wefts and keratin bonds, as well as wigs and men’s hair systems.</p>
          <p>Appointments start at 6 am. Bruce also visits clients at home, in senior communities and in hospitals.</p>
          <div class="studio-links">
            <a class="studio-text" href="services.html">Studio services ${studioIcon('diagonal')}</a>
            <a class="studio-text" href="services/home-facility-mobile-hairstylist.html">Home visits ${studioIcon('diagonal')}</a>
          </div>
        </div>
        <img class="studio-photo" src="assets/images/color-bar-products.jpg" alt="Brushes and color at the mixing station" loading="lazy" />
      </div>
    </section>
  `;

  writePage(
    relPath,
    renderLayout({
      relPath,
      title: 'About Bruce | 30+ Years Hair Stylist & Extension Specialist in McLean, VA',
      metaDescription:
        'Learn about Bruce at Hair Creations by Bruce (Salon Dyanne, McLean House Suite 106, McLean VA). Over 30 years of experience in extensions, color, men’s hair systems, and home visits.',
      canonicalPath: relPath,
      ogImage: '/assets/images/studio-craftsmanship.jpg',
      breadcrumbs: [{ label: 'About Bruce', path: relPath }],
      bodyHtml
    })
  );
}

// 3. SERVICES DIRECTORY PAGE (`services.html`)
function buildServicesDirectoryPage() {
  const relPath = 'services.html';
  const bodyHtml = `
    ${pageHero(relPath, {
      label: 'Hair Creations by Bruce', title: 'Signature <em>services</em>',
      image: 'assets/images/service-microfusion.jpg',
      intro: 'Explore cuts, color, extensions and hair systems. Choose a service for pricing, care advice and what to expect.'
    })}
    <section class="studio-width collection">
      ${filterBar('Filter services', {
        extensions: 'Extensions &amp; wigs', color: 'Color', mens: 'Men’s hair', cuts: 'Women’s cuts',
        smoothing: 'Keratin &amp; perms', concierge: 'Home visits'
      })}
      <div class="photo-grid">
        ${orderedServices.map(service => `
          <a class="service-tile" href="services/${service.slug}.html" data-filter-category="${service.category}">
            <div class="photo-frame"><img src="${toRel(relPath, service.heroImage)}" alt="${service.heroAlt}" loading="lazy" /></div>
            <h2>${featured.get(service.slug) || service.shortTitle} ${studioIcon('diagonal')}</h2>
            <p>${service.priceLabel}</p>
          </a>`).join('')}
      </div>
    </section>
  `;

  writePage(
    relPath,
    renderLayout({
      relPath,
      title: 'Our Services | Hair Extensions, Color, Cuts & Men’s Hair Systems in McLean, VA',
      metaDescription:
        'Explore all 14 hair salon services at Hair Creations by Bruce in McLean, VA: Remy hair extensions, Micro-Links, Micro-Fusion, Wella/Goldwell color, Brazilian Blowouts, perms, wigs & men’s hair systems.',
      canonicalPath: relPath,
      breadcrumbs: [{ label: 'Services', path: relPath }],
      bodyHtml
    })
  );
}

// 4. PRICING PAGE (`pricing.html`)
function buildPricingPage() {
  const relPath = 'pricing.html';
  const bodyHtml = `
    ${pageHero(relPath, {
      label: 'McLean, Virginia', title: 'Studio <em>pricing</em>',
      image: 'assets/images/spotlight-extensions-atelier.jpg',
      intro: 'For full-head extensions, custom hair systems or corrective color, start with a complimentary consultation for a personalized quote.',
      actions: [book, ['services.html', 'All services']]
    })}
    <div class="studio-width price-menu">
      <nav class="menu-jumps" aria-label="Price categories">
        ${PRICING_CATEGORIES.map(cat => `<a href="#${cat.id}">${priceGroups[cat.id]} ${studioIcon('down')}</a>`).join('')}
      </nav>
      ${PRICING_CATEGORIES.map(cat => `
        <section class="menu-group" id="${cat.id}">
          <div><h2>${priceGroups[cat.id]}</h2><p>${cat.subtitle}</p></div>
          <ul class="price-list">
            ${cat.items.map(item => `
              <li><div><a href="${toRel(relPath, item.link)}">${item.name}</a>
                <p>${item.desc}</p></div>
                <strong>${item.price}</strong>
              </li>`).join('')}
          </ul>
        </section>`).join('')}
      <div class="callout-box">
        <h2>Bringing your own hair?</h2>
        <p>Bruce installs, blends and styles client-supplied extensions, wigs and men’s hair systems. <a href="guides/byoh-bring-your-own-hair-policy.html">Read the fitting guide</a>.</p>
        <p>The studio accepts cash and all major credit cards.</p>
      </div>
    </div>
  `;

  writePage(
    relPath,
    renderLayout({
      relPath,
      title: 'Salon Price List | Haircuts, Color, Extensions & Men’s Hair Systems in McLean, VA',
      metaDescription:
        'Updated 2026 price list for Hair Creations by Bruce in McLean, VA. Men’s Haircuts ($45), Women’s Cut & Finish ($85), Single Color ($110+), Cut & Color ($165+), Brazilian Blowout ($250+), Toupee Maintenance ($95).',
      canonicalPath: relPath,
      breadcrumbs: [{ label: 'Pricing', path: relPath }],
      bodyHtml
    })
  );
}

// 5. GALLERY PAGE (`gallery.html`)
function buildGalleryPage() {
  const relPath = 'gallery.html';
  const galleryItems = [
    {
      img: '/assets/images/hero-salon.jpg',
      title: 'Private Suite at McLean House (Suite 106)',
      cat: 'studio',
      desc: 'Calm, sunlit one-on-one styling suite at 6800 Fleetwood Rd, McLean, VA.'
    },
    {
      img: '/assets/images/service-extensions.jpg',
      title: '100% Remy Hair Extensions — Italian Wave',
      cat: 'extensions',
      desc: 'Seamless volume and length custom color-matched in chestnut and honey caramel.'
    },
    {
      img: '/assets/images/service-microfusion.jpg',
      title: 'Micro-Fusion Golden Blonde Extensions',
      cat: 'extensions',
      desc: 'Strand-by-strand invisible keratin bonds with natural 360-degree movement.'
    },
    {
      img: '/assets/images/spotlight-extensions-atelier.jpg',
      title: 'Custom Color-Matched Remy Hair Bundles',
      cat: 'extensions',
      desc: 'Straight, Curly, Deep Curl, and Italian Wave textures—order custom or Bring Your Own Hair (BYOH).'
    },
    {
      img: '/assets/images/service-balayage.jpg',
      title: 'Sun-Kissed Dimensional Balayage & Gloss',
      cat: 'color',
      desc: 'Hand-painted highlights formulated with Wella and Redken Shades EQ gloss ($225+).'
    },
    {
      img: '/assets/images/gallery-ombre-waves.jpg',
      title: 'Espresso-to-Bronze Ombré Waves',
      cat: 'color',
      desc: 'Seamless root-melt ombré transition with mirror-like conditioning shine.'
    },
    {
      img: '/assets/images/service-mens-cut.jpg',
      title: "Executive Men's Scissor Cut & Gray Blending",
      cat: 'mens',
      desc: 'Precision tailored cut ($45) paired with natural demi-permanent temple blending ($75).'
    },
    {
      img: '/assets/images/service-keratin-blowout.jpg',
      title: 'Brazilian Blowout Mirror-Shine Finish',
      cat: 'smoothing',
      desc: '12 weeks of humidity-proof smoothness and effortless daily styling ($250+).'
    },
    {
      img: '/assets/images/service-mens-system.jpg',
      title: "Undetectable Men's Hair Replacement System",
      cat: 'mens',
      desc: 'Custom skin/lace hair system applied and razor-blended into natural sides ($125–$165).'
    },
    {
      img: '/assets/images/service-microlinks.jpg',
      title: 'Copper & Acrylic Micro-Link Weft Installation',
      cat: 'extensions',
      desc: 'Zero-heat, zero-glue beaded extension craftsmanship with $95/hr tightening maintenance.'
    },
    {
      img: '/assets/images/service-extension-maintenance.jpg',
      title: 'Extension Removal & Restorative Scalp Ritual',
      cat: 'extensions',
      desc: 'Safe, damage-free extension removal ($85+), detangling, and deep conditioning.'
    },
    {
      img: '/assets/images/service-non-peroxide-color.jpg',
      title: 'Non-Peroxide Luminous Auburn Color',
      cat: 'color',
      desc: 'Gentle, ammonia-free and peroxide-free vibrant color safe for sensitive scalps ($125+).'
    },
    {
      img: '/assets/images/service-womens-cut.jpg',
      title: "Women's Layered Haircut & Signature Blowout",
      cat: 'cuts',
      desc: 'Face-framing layers and bouncy round-brush finish ($85).'
    },
    {
      img: '/assets/images/studio-craftsmanship.jpg',
      title: 'Bespoke Scissor & Razor Cutting Artistry',
      cat: 'cuts',
      desc: 'Over 30 years of master haircutting tailored to your natural growth pattern.'
    },
    {
      img: '/assets/images/service-wigs-systems.jpg',
      title: "Custom Women's Wigs, Toppers & Sew-Ins",
      cat: 'extensions',
      desc: 'Dignified, private fitting, hairline customization, and secure attachment ($120+).'
    },
    {
      img: '/assets/images/service-spiral-perm.jpg',
      title: 'Hydrated Spiral Perm & Defined Curls',
      cat: 'smoothing',
      desc: 'Springy, conditioned spiral waves and permanent texture styling ($165+).'
    },
    {
      img: '/assets/images/color-bar-products.jpg',
      title: 'Wella, Goldwell, L’Oréal & Redken Color Bar',
      cat: 'color',
      desc: 'Four premier professional color houses custom-mixed for your hair structure.'
    },
    {
      img: '/assets/images/about-studio-detail.jpg',
      title: 'Sunlit Travertine & Brass Atelier Details',
      cat: 'studio',
      desc: 'Quiet, private morning appointments from 6:00 AM to 3:00 PM Monday–Saturday.'
    },
    {
      img: '/assets/images/service-mobile-concierge.jpg',
      title: 'In-Home & Senior Facility Concierge Visits',
      cat: 'studio',
      desc: 'Bringing salon haircuts, styling, and grooming directly to McLean & NoVA homes.'
    }
  ];

  const bodyHtml = `
    ${pageHero(relPath, {
      label: 'Hair Creations by Bruce', title: 'The <em>lookbook</em>',
      image: 'assets/images/gallery-ombre-waves.jpg',
      intro: 'Find a shade, a shape or a texture to bring to your next appointment.'
    })}
    <section class="studio-width collection">
      ${filterBar('Filter gallery images', {
        extensions: 'Extensions &amp; wigs', color: 'Color', cuts: 'Women’s cuts', mens: 'Men’s hair',
        smoothing: 'Keratin &amp; perms', studio: 'Studio &amp; home visits'
      })}
      <div class="photo-grid lookbook">
        ${galleryItems.map(item => `
          <figure data-filter-category="${item.cat}">
            <a class="photo-frame" href="${toRel(relPath, item.img)}" aria-label="Enlarge ${item.title}">
              <img src="${toRel(relPath, item.img)}" alt="${item.title}" loading="lazy" />
              <span aria-hidden="true">+</span>
            </a>
            <figcaption>
              <h2>${item.title}</h2>
              <p>${item.desc}</p>
            </figcaption>
          </figure>`).join('')}
      </div>
    </section>
    <dialog id="look-viewer" aria-labelledby="look-title">
      <button type="button" aria-label="Close image" class="close-look" autofocus>×</button>
      <img alt="" />
      <div class="look-caption">
        <button type="button" aria-label="Previous image">${studioIcon('right')}</button>
        <span id="look-title"></span>
        <button type="button" aria-label="Next image">${studioIcon('right')}</button>
      </div>
    </dialog>
  `;

  writePage(
    relPath,
    renderLayout({
      relPath,
      title: 'Lookbook & Photo Gallery | Hair Creations by Bruce in McLean, VA',
      metaDescription:
        'Browse photos of Remy hair extensions, micro-links, balayage highlights, Brazilian Blowouts, men’s hair replacement systems, and our private McLean House studio.',
      canonicalPath: relPath,
      breadcrumbs: [{ label: 'Lookbook', path: relPath }],
      bodyHtml
    })
  );
}

// 6. CONTACT & BOOKING PAGE (`contact.html`)
function buildContactPage() {
  const relPath = 'contact.html';
  const bodyHtml = `
    ${pageHero(relPath, {
      label: 'Salon Dyanne · By appointment', title: 'Visit <em>Bruce</em>',
      image: 'assets/images/hero-salon.jpg',
      intro: '6800 Fleetwood Road, Suite 106<br>McLean, VA 22101<br>Monday–Saturday, 6 am–3 pm',
      actions: [['#request', 'Request a visit'], directions]
    })}
    <section class="studio-width studio-section content-layout" id="request">
      <div class="booking">
        <h2>Request an appointment</h2>
        <p>Choose a service and a time that works for you. Review and send the request in your email app. Bruce will confirm availability with you directly.</p>
        <p>Fields marked * are required.</p>
        <noscript>To book without JavaScript, call <a href="tel:+15712133667">(571) 213-3667</a> or email <a href="mailto:Sambru703@aol.com">Sambru703@aol.com</a>.</noscript>
      <form id="appointment-request-form" method="post" hidden>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label" for="clientName">Your name *</label>
            <input class="form-control" type="text" id="clientName" name="clientName" autocomplete="name" required placeholder="Jane Doe" />
          </div>
          <div class="form-group">
            <label class="form-label" for="clientPhone">Phone number *</label>
            <input class="form-control" type="tel" id="clientPhone" name="clientPhone" autocomplete="tel" required placeholder="(703) 555-0199" />
          </div>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label" for="serviceType">Service *</label>
            <select class="form-control" id="serviceType" name="serviceType" required>
              <option value="" selected disabled>Choose a service</option>
              <option value="Free Hair Extensions Consultation">Free Hair Extensions Consultation</option>
              <option value="Bring Your Own Hair (BYOH) Extension Install ($250+)">Bring Your Own Hair (BYOH) Extension Install ($250+)</option>
              <option value="Micro-Link Tightening Maintenance ($95/hr)">Micro-Link Tightening Maintenance ($95/hr)</option>
              <option value="Haircut & Custom Color Finish ($165+)">Haircut &amp; Custom Color Finish ($165+)</option>
              <option value="Women's Single-Process Color Only ($110+)">Women's Single-Process Color Only ($110+)</option>
              <option value="Balayage / Full Highlights & Finish ($225+)">Balayage / Full Highlights &amp; Finish ($225+)</option>
              <option value="Partial Highlights & Finish ($145+)">Partial Highlights &amp; Finish ($145+)</option>
              <option value="Non-Peroxide Gentle Hair Color ($125+)">Non-Peroxide Gentle Hair Color ($125+)</option>
              <option value="Women's Haircut & Blowout ($85)">Women's Haircut &amp; Blowout ($85)</option>
              <option value="Shampoo & Signature Blowout ($55)">Shampoo &amp; Signature Blowout ($55)</option>
              <option value="Men's Precision Haircut ($45)">Men's Precision Haircut ($45)</option>
              <option value="Men's Gray Blending Color & Finish ($75)">Men's Gray Blending Color &amp; Finish ($75)</option>
              <option value="Men's Hair System Application w/ Cut ($125–$165)">Men's Hair System Application w/ Cut ($125–$165)</option>
              <option value="Men's Toupee Maintenance ($95)">Men's Toupee Maintenance ($95)</option>
              <option value="Women's Wig Fitting / Custom Sew-In ($120+)">Women's Wig Fitting / Custom Sew-In ($120+)</option>
              <option value="Brazilian Blowout / Keratin Smoothing ($250+)">Brazilian Blowout / Keratin Smoothing ($250+)</option>
              <option value="Perm / Spiral Waves with Finish ($165+)">Perm / Spiral Waves with Finish ($165+)</option>
              <option value="In-Home / Senior Facility Visit">In-Home / Senior Facility Visit</option>
              <option value="Other service or question">Other service or question</option>
              <option value="Men's Valet / Sterling Silver Cleaning">Men's Valet / Sterling Silver Cleaning</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="visitType">Visit location</label>
            <select class="form-control" id="visitType" name="visitType">
              <option value="In-Studio (McLean House Suite 106)">In-Studio (McLean House Suite 106)</option>
              <option value="In-Home / Residence Visit">In-Home / Residence Visit</option>
              <option value="Senior Living / Assisted Living / Hospital">Senior Living / Assisted Living / Hospital</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="preferredDay">Preferred day and time</label>
          <input class="form-control" type="text" id="preferredDay" name="preferredDay" placeholder="e.g., Tuesday or Thursday around 7:30 AM" />
        </div>

        <div class="form-group">
          <label class="form-label" for="notes">Questions or hair details (optional)</label>
          <textarea class="form-control" id="notes" name="notes" rows="3" placeholder="Tell Bruce about your hair goals, current color, or whether you are bringing your own hair..."></textarea>
        </div>

        <button type="submit" class="studio-button">Open email draft ${studioIcon('diagonal')}</button>
        <div id="booking-form-status" class="callout-box" role="status" hidden></div>
      </form>
      </div>
      <aside class="sidebar-sticky">
        <h2>Get in touch</h2>
        <div class="studio-links">
          <a class="studio-text" href="tel:+15712133667">(571) 213-3667 ${studioIcon('phone')}</a>
          <a class="studio-text" href="mailto:Sambru703@aol.com">Sambru703@aol.com ${studioIcon('diagonal')}</a>
        </div>
        <img class="studio-photo" src="assets/images/mclean-neighborhood.jpg" alt="McLean neighborhood" loading="lazy" />
        <h3>Finding the studio</h3>
        <p>Look for Salon Dyanne on the ground floor of McLean House, Suite 106, near Old Dominion Drive and Chain Bridge Road. Visitor parking is available at the building.</p>
        <p>Closed Sundays.</p>
        <div class="studio-links">
          <a class="studio-text" href="${GOOGLE_MAPS_URL}">Google Maps ${studioIcon('diagonal')}</a>
          <a class="studio-text" href="${GMB_SHARE_URL}">Google profile ${studioIcon('diagonal')}</a>
        </div>
      </aside>
    </section>
  `;

  writePage(
    relPath,
    renderLayout({
      relPath,
      title: 'Contact & Directions | Hair Creations by Bruce in McLean, VA (6800 Fleetwood Rd)',
      metaDescription:
        'Book an appointment with Hair Creations by Bruce at McLean House (6800 Fleetwood Rd Suite 106, McLean, VA 22101). Call (571) 213-3667 or email Sambru703@aol.com. Open Mon–Sat 6am–3pm.',
      canonicalPath: relPath,
      breadcrumbs: [{ label: 'Contact & Directions', path: relPath }],
      bodyHtml
    })
  );
}

// 7. INDIVIDUAL SERVICE PAGES (14 Pages in `services/*.html`)
function accentTitle(title) {
  const parts = title.split(' ');
  const last = parts.pop();
  return `${parts.join(' ')} <em>${last}</em>`;
}

function questions(items) {
  return `<div class="faq-list studio-prices">
    ${items.map(({ q, a }) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
  </div>`;
}

function buildServiceDetailPages() {
  SERVICES.forEach((service) => {
    const relPath = `services/${service.slug}.html`;
    const relatedServices = SERVICES.filter(s => s !== service)
      .sort((a, b) => Number(b.category === service.category) - Number(a.category === service.category))
      .slice(0, 3);

    const serviceSchema = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: service.title,
      description: service.metaDescription,
      provider: {
        '@id': `${SITE_URL}/#salon`
      },
      areaServed: {
        '@type': 'City',
        name: 'McLean, VA'
      }
    };

    const faqSchema =
      service.faqs && service.faqs.length > 0
        ? {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: service.faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: {
                '@type': 'Answer',
                text: f.a
              }
            }))
          }
        : null;

    const bodyHtml = `
      ${pageHero(relPath, {
        parent: ['services.html', 'Services'], label: 'McLean, VA',
        title: accentTitle(service.shortTitle.replace('Hair Extensions Overview', 'Hair Extensions')),
        image: service.heroImage, alt: service.heroAlt, intro: service.priceLabel,
        actions: [book, ['pricing.html', 'Full price list']]
      })}
      <section class="studio-width studio-section content-layout">
          <article class="prose">
            <h2>What to expect</h2>
            <p>${service.lead}</p>
            <ul class="check-list">
              ${service.highlights.map((h) => `<li>${h}</li>`).join('\n              ')}
            </ul>

            ${service.sections
              .map(
                (sec) => `
              <h2>${sec.heading}</h2>
              ${sec.body.map((p) => `<p>${p}</p>`).join('\n              ')}
            `
              )
              .join('\n')}

            ${service.faqs?.length ? `<h2>Common questions</h2>${questions(service.faqs)}` : ''}
          </article>
          <aside class="sidebar-sticky">
            <h2>Related services</h2>
            <ul class="side-list">
              ${relatedServices.map(rs => `
                <li><a href="${rs.slug}.html">
                  <img loading="lazy" src="${toRel(relPath, rs.heroImage)}" alt="" />
                  ${rs.shortTitle} ${studioIcon('diagonal')}
                </a></li>`).join('')}
            </ul>
            <a class="studio-text" href="../services.html">All services ${studioIcon('diagonal')}</a>
          </aside>
      </section>
    `;

    writePage(
      relPath,
      renderLayout({
        relPath,
        title: `${service.title} | Hair Creations by Bruce`,
        metaDescription: service.metaDescription,
        canonicalPath: relPath,
        ogImage: service.heroImage,
        breadcrumbs: [
          { label: 'Services', path: 'services.html' },
          { label: service.shortTitle, path: relPath }
        ],
        extraJsonLd: [serviceSchema, ...(faqSchema ? [faqSchema] : [])],
        bodyHtml
      })
    );
  });
}

// 8. LOCATION PAGES (10 Pages in `locations/*.html`)
function buildLocationPages() {
  LOCATIONS.forEach((loc) => {
    const relPath = `locations/${loc.slug}.html`;
    const otherLocations = LOCATIONS.filter((l) => l.slug !== loc.slug);

    const bodyHtml = `
      ${pageHero(relPath, {
        parent: ['contact.html', 'Visit'], label: 'McLean studio',
        title: `Serving <em>${loc.city}</em>`,
        intro: loc.driveTime, image: loc.heroImage, actions: [book, directions]
      })}
      <section class="studio-width studio-section content-layout">
          <article class="prose">
            <h2>Hair care for ${loc.shortName} clients</h2>
            <p>${loc.lead}</p>
            ${loc.localContext.map((p) => `<p>${p}</p>`).join('\n            ')}

            <h2>Studio &amp; home services</h2>
            <ul class="check-list">
              <li><a href="${toRel(relPath, '/services/hair-extensions.html')}"><strong>100% Remy Hair Extensions &amp; BYOH Installation:</strong></a> Micro-Links, Wefts, and Micro-Fusion bonds in Straight, Curly, Deep Curl, and Italian Wave.</li>
              <li><a href="${toRel(relPath, '/services/hair-coloring.html')}"><strong>Custom Wella, Goldwell, L’Oréal &amp; Redken Color:</strong></a> Single-process color ($110+), Cut &amp; Color Finish ($165+), and Non-Peroxide gentle color ($125+).</li>
              <li><a href="${toRel(relPath, '/services/balayage-highlights-ombre.html')}"><strong>Balayage &amp; Dimensional Highlights:</strong></a> Partial highlights ($145+) and full-head hand-painted balayage or foils ($225+).</li>
              <li><a href="${toRel(relPath, '/services/mens-hair-systems-toupees.html')}"><strong>Confidential Men’s Hair Systems &amp; Toupees:</strong></a> Application with cut-in ($125–$165) and $95 maintenance visits—bring your own unit or order custom.</li>
              <li><a href="${toRel(relPath, '/services/mens-haircuts-grooming.html')}"><strong>Men’s Precision Haircuts ($45) &amp; Women’s Cut + Blowout ($85):</strong></a> Open at 6:00 AM Mon–Sat for effortless pre-commute scheduling.</li>
              <li><a href="${toRel(relPath, '/services/home-facility-mobile-hairstylist.html')}"><strong>In-Home &amp; Assisted Living Visits in ${loc.shortName}:</strong></a> Mobile haircare, Men’s Personal Valet Services, and Expert Sterling Silver Cleaning.</li>
            </ul>
          </article>

          <aside>
            <div class="callout-box">
              <h2>Getting here</h2>
              <p>${loc.routeSummary}</p>
              <a class="studio-text" href="${GOOGLE_MAPS_URL}">Open directions ${studioIcon('diagonal')}</a>
            </div>
            <h3>Neighborhoods served</h3>
            <p>${loc.neighborhoods}</p>
            <details class="nearby">
              <summary>Nearby communities</summary>
              <ul class="side-list">
                ${otherLocations.map(ol => `<li><a href="${ol.slug}.html">${ol.city} ${studioIcon('diagonal')}</a></li>`).join('')}
              </ul>
            </details>
          </aside>
      </section>
    `;

    writePage(
      relPath,
      renderLayout({
        relPath,
        title: `Hair Salon & Extension Studio Serving ${loc.city} | Hair Creations by Bruce`,
        metaDescription: loc.metaDescription,
        canonicalPath: relPath,
        ogImage: loc.heroImage,
        breadcrumbs: [
          { label: 'Service Areas', path: 'locations/mclean-va.html' },
          { label: loc.city, path: relPath }
        ],
        bodyHtml
      })
    );
  });
}

// 9. CLIENT GUIDE PAGES (4 Pages in `guides/*.html`) + FAQ PAGE (`faq.html`)
function buildGuideAndFaqPages() {
  GUIDES.forEach((guide) => {
    const relPath = `guides/${guide.slug}.html`;
    const bodyHtml = `
      ${pageHero(relPath, {
        parent: ['faq.html', 'Guides'], label: guide.readTime,
        title: accentTitle(guide.shortTitle.replace(/ Guide$/, '')), image: guide.heroImage,
        intro: guide.lead
      })}
      <section class="studio-width studio-section content-layout">
          <article class="prose">
            ${guide.sections
              .map(
                (sec) => `
              <h2>${sec.heading}</h2>
              ${sec.body.map((p) => `<p>${p}</p>`).join('\n              ')}
            `
              )
              .join('\n')}

          </article>
          ${guideLinks(relPath)}
      </section>
    `;

    writePage(
      relPath,
      renderLayout({
        relPath,
        title: `${guide.title} | Hair Creations by Bruce McLean, VA`,
        metaDescription: guide.metaDescription,
        canonicalPath: relPath,
        ogImage: guide.heroImage,
        breadcrumbs: [
          { label: 'Guides & FAQ', path: 'faq.html' },
          { label: guide.shortTitle, path: relPath }
        ],
        bodyHtml
      })
    );
  });

  // 35th Page: FAQ Page (`faq.html`)
  const faqRelPath = 'faq.html';
  const allFaqs = [
    {
      q: 'Where is Hair Creations by Bruce located and where do I park?',
      a: 'We are located inside the McLean House Condo Building (Bruce @ Salon Dyanne) at 6800 Fleetwood Rd, Suite 106, McLean, VA 22101. Convenient surface visitor parking is available right at the building in downtown McLean.'
    },
    {
      q: 'What are Bruce’s hours and do I need an appointment?',
      a: 'Bruce operates by appointment only Monday through Saturday from 6:00 AM to 3:00 PM. Our early 6:00 AM opening is ideal for executives, commuters, and clients who want a quiet morning appointment before work.'
    },
    {
      q: 'Can I bring my own hair extensions or men’s hair system for Bruce to install?',
      a: 'Yes! "If you have your own hair, bring it and I will put it in." Bruce installs client-supplied 100% Remy extensions (BYOH installation starting at $250+), women’s wigs ($120+), and men’s hair replacement systems of all base types ($125–$165 with cut-in).'
    },
    {
      q: 'What professional hair color brands do you use?',
      a: 'We formulate with Wella Color, Goldwell Colors, L’Oréal Professionnel, and Redken—plus gentle Non-Peroxide and Ammonia-Free color options for sensitive scalps.'
    },
    {
      q: 'Do you travel to private homes, senior living facilities, or hospitals?',
      a: 'Yes, Bruce is available for in-home, assisted living, nursing facility, and hospital haircare visits throughout McLean and Northern Virginia, and also provides Men’s Personal Valet Services and Expert Sterling Silver Cleaning.'
    },
    {
      q: 'What forms of payment do you accept?',
      a: 'For your convenience, we accept all major credit cards (Visa, MasterCard, American Express, Discover) as well as cash.'
    }
  ];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: allFaqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a
      }
    }))
  };

  const faqBodyHtml = `
    ${pageHero(faqRelPath, {
      label: 'Hair Creations by Bruce', title: 'Guides &amp; <em>FAQ</em>',
      image: 'assets/images/about-studio-detail.jpg',
      intro: 'Plan your first visit or learn how to care for your hair between appointments.'
    })}
    <section class="studio-width studio-section content-layout">
      <div><h2>Before your visit</h2>${questions(allFaqs)}</div>
      ${guideLinks(faqRelPath)}
    </section>
  `;

  writePage(
    faqRelPath,
    renderLayout({
      relPath: faqRelPath,
      title: 'Frequently Asked Questions | Hair Creations by Bruce in McLean, VA',
      metaDescription:
        'FAQs about Hair Creations by Bruce in McLean, VA: parking at 6800 Fleetwood Rd Suite 106, 6:00 AM hours, Bring Your Own Hair (BYOH) extensions, men’s hair systems, and pricing.',
      canonicalPath: faqRelPath,
      breadcrumbs: [{ label: 'FAQ', path: faqRelPath }],
      extraJsonLd: [faqSchema],
      bodyHtml: faqBodyHtml
    })
  );
}

// 10. 404 Page (`404.html`), `sitemap.xml`, and `robots.txt`
function buildAuxiliaryFiles() {
  const relPath = '404.html';
  const bodyHtml = pageHero(relPath, {
    label: 'Error 404', title: 'Page <em>not found</em>',
    image: 'assets/images/hero-salon.jpg',
    intro: 'This page may have moved. Find your way back to the studio or browse the service menu.',
    actions: [['index.html', 'Back home'], ['services.html', 'All services']]
  });

  fs.writeFileSync(
    path.join(ROOT_DIR, relPath),
    renderLayout({
      relPath,
      title: 'Page Not Found | Hair Creations by Bruce in McLean, VA',
      metaDescription: 'Return to Hair Creations by Bruce in McLean, VA for haircuts, color, extensions, and hair replacement systems.',
      canonicalPath: '404.html',
      bodyHtml
    }),
    'utf8'
  );

  // Build XML Sitemap for all 35 canonical content pages
  const urlsXml = generatedPages
    .map((p) => {
      const loc = p === 'index.html' ? `${SITE_URL}/` : `${SITE_URL}/${p}`;
      const priority = p === 'index.html' ? '1.0' : p.includes('/') ? '0.8' : '0.9';
      return `  <url>
    <loc>${loc}</loc>
    <lastmod>${TODAY_ISO}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${priority}</priority>
  </url>`;
    })
    .join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;
  fs.writeFileSync(path.join(ROOT_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
  fs.writeFileSync(path.join(ROOT_DIR, 'robots.txt'), robotsTxt, 'utf8');
}

// Run all builders
buildHomePage();
buildAboutPage();
buildServicesDirectoryPage();
buildPricingPage();
buildGalleryPage();
buildContactPage();
buildServiceDetailPages();
buildLocationPages();
buildGuideAndFaqPages();
buildAuxiliaryFiles();

console.log(`Successfully rebuilt ${generatedPages.length} canonical HTML pages (+ 404.html, sitemap.xml, robots.txt)!`);
