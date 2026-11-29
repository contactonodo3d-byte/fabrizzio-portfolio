import { contact as expoContact } from './expo-contact.js';
import { applyContactIcons } from './contact-icons.js';
import { workBrowser, returnToProject } from './work-browser.js';
import { selectedProjects, caseGallery, setupMediaViewer } from './selected-projects.js';
import { site, isHiddenProject, copy as englishCopy, projects as englishProjects, heroCovers as englishCovers, services as englishServices, labEntries } from './content.js';
import { locales } from './translations.js';
import { ORIGIN, absoluteUrl, metaFor, caseMetaTitle, caseMetaDescription } from './seo-meta.js';
import { imageTag, imageSizes } from './responsive-image.js';
import { languageFromPath, localizedHref, stripLocale, languageSwitchTargets } from './locale-path.js';
import { englishAboutBody, englishCaseBody, englishCases, englishNavLinks, englishWorkLead, tradeShowBody, whiteLabelBody } from './approved-english.js';

const pathName = location.pathname.replace(/\/index\.html$/, '/');
const language = languageFromPath(pathName);
document.documentElement.lang = language;
const L = (href) => localizedHref(language, href);
const translated = locales[language] || {};
function merge(base, override) {
  if (!override) return base;
  if (Array.isArray(base)) return base.map((item, index) => merge(item, override[index]));
  if (base && typeof base === 'object') return Object.fromEntries(Object.entries(base).map(([key, value]) => [key, merge(value, override[key])]));
  return override ?? base;
}
const copy = merge(englishCopy, translated.copy);
const allProjects = [...selectedProjects(language), ...merge(englishProjects, translated.projects)].map((project) => ({
  ...project,
  href: localizedHref(language, project.href),
}));
const projects = allProjects.filter((project) => !isHiddenProject(project));
const heroCovers = ['foody','casa-albirroja','indufar-2026','gio-mobili','black-sail','adm-human-rights-report','kamelio','bad-liar'].map((slug, index) => {
  const project = projects.find(p => p.slug === slug);
  const gio = slug === 'gio-mobili';
  return {id: String(index + 1).padStart(2, '0'), title: project.title, story: project.title,
    category: project.label, thumbnail: gio ? '/images/selected/gio-mobili/2.webp' : project.thumbnail,
    width: gio ? 1540 : project.width, height: gio ? 1078 : project.height,
    href: project.href, theme: ['cover-yellow','cover-blue','cover-orange','cover-pink','cover-black','cover-purple','cover-blue','cover-yellow'][index]};
});
const serviceOptions = merge(englishServices, translated.services);
const englishUi = { select: 'Select', coverInstructions: 'Project covers. Use the arrow keys, mouse wheel, or drag to browse.', portfolioSlot: 'PORTFOLIO SLOT', illustrative: 'Illustrative composition for a future', service: 'SERVICE', inquire: 'Inquire about', notFound: 'PAGE NOT FOUND', notFoundTitle: 'Nothing here<br/><em>yet.</em>', backHome: 'Back home ↗', emailSetup: 'The contact address has not been configured yet. Please add it in src/content.js before launch.', emailPrepared: 'Your email app should open with a prepared message. Please send it there to complete your inquiry.', contactPage: 'Go to contact page', previousCover: 'Previous cover', nextCover: 'Next cover', openMenu: 'Open menu', closeMenu: 'Close menu' };
const ui = { ...englishUi, ...translated.ui };

const app = document.querySelector('#app');
const route = stripLocale(pathName);
const isPlaceholderEmail = site.email === 'hello@example.com';

function playlistDetails() {
  try {
    const url = new URL(site.playlistUrl);
    const match = url.protocol === 'https:' && url.hostname === 'open.spotify.com'
      ? url.pathname.match(/^\/(?:embed\/)?playlist\/([\w]+)\/?$/)
      : null;
    if (!match) return null;
    const external = new URL(`https://open.spotify.com/playlist/${match[1]}`);
    return { url: external.href, embed: url.href };
  } catch { return null; }
}

const icon = (name) => ({
  arrow: '<svg class="icon icon-forward-doodle" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 5.3c2.2 2 4.4 4.1 6.8 6.7-2.3 2.5-4.6 4.7-6.7 6.8M10.7 5.2c2.3 2.1 4.5 4.2 6.8 6.8-2.4 2.5-4.6 4.6-6.7 6.7M19 5.4c-.1 2.2.1 4.4 0 6.6.1 2.3-.1 4.5 0 6.7"/></svg>',
  right: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>',
  plus: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  up: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg>',
  down: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14m-6-6 6 6 6-6"/></svg>',
  downRight: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 18 18M8 18h10V8"/></svg>',
})[name];
const display = ({ line1, line2 = '', accent = '' }) => `${line1}<br/>${line2}${accent ? `<em>${accent}</em>` : ''}`;
const languageSwitch = () => {
  const tail = location.search + location.hash;
  const localized = L(route === '/' ? '/' : route);
  const targets = languageSwitchTargets(localized);
  const item = (code, href) => {
    const langRef = targets.paired ? ` hreflang="${code}"` : '';
    return `<a href="${href}${tail}" lang="${code}"${langRef}${language === code ? ' aria-current="page"' : ''}>${code.toUpperCase()}</a>`;
  };
  return `<nav class="language-switch" aria-label="Language / Idioma">${item('es', targets.es)}${item('en', targets.en)}</nav>`;
};

function header() {
  return `<header class="site-header"><div class="container header-inner">
    <a class="wordmark" href="${L('/')}" aria-label="Fabrizzio Ruiz home">FABRIZZIO<span class="wordmark-dot">.</span></a>
    <nav class="desktop-nav" aria-label="Main navigation">
      <a href="${L('/')}" ${route === '/' ? 'aria-current="page"' : ''}>Home</a>
      <a href="${L('/work/')}" ${route === '/work/' ? 'aria-current="page"' : ''}>${copy.navigation.work}</a>
      <a href="${L('/services/')}" ${route === '/services/' ? 'aria-current="page"' : ''}>${copy.navigation.services}</a>${language === 'en' ? englishNavLinks(route) : ''}<a href="${L('/expo/')}">${{es:'Stands',en:'Expo booths',pt:'Estandes'}[language]}</a>
      <a href="${L('/lab/')}" ${route === '/lab/' ? 'aria-current="page"' : ''}>${copy.navigation.lab}</a>
      <a href="${L('/about/')}" ${route === '/about/' ? 'aria-current="page"' : ''}>${copy.navigation.about}</a><a href="/superflyer/">Superflyer</a>
    </nav>
    <div class="header-tools">${languageSwitch()}
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="${ui.openMenu}"><span></span><span></span></button>
    </div>
    <a class="header-cta" href="${L('/contact/')}">${copy.navigation.startProject} <span>${icon('arrow')}</span></a>
  </div><nav id="mobile-nav" class="mobile-nav" aria-label="Mobile navigation" hidden>
    <a href="${L('/')}">Home</a><a href="${L('/work/')}">${copy.navigation.work}</a><a href="${L('/services/')}">${copy.navigation.services}</a>${language === 'en' ? englishNavLinks(route) : ''}<a href="${L('/expo/')}">${{es:'Stands',en:'Expo booths',pt:'Estandes'}[language]}</a><a href="${L('/lab/')}">${copy.navigation.lab}</a><a href="${L('/about/')}">${copy.navigation.about}</a><a href="/superflyer/">Superflyer</a><a href="${L('/contact/')}">${copy.navigation.startProject}</a>
  </nav></header>`;
}

function whatsappButton() {
  const messages = {
    es: 'Hola Fabrizzio, vi tu portfolio y quiero conversar sobre un proyecto.',
    en: 'Hi Fabrizzio, I saw your portfolio and would like to discuss a project.',
    pt: 'Olá Fabrizzio, vi seu portfólio e gostaria de conversar sobre um projeto.',
  };
  const labels = { es: 'Escribime por WhatsApp', en: 'Message me on WhatsApp', pt: 'Fale comigo pelo WhatsApp' };
  const href = 'https://wa.me/' + expoContact.whatsapp + '?text=' + encodeURIComponent(messages[language]);
  return `<a class="button whatsapp-button" href="${href}">${labels[language]}</a>`;
}

function footer() {
  return `<footer class="footer"><div class="container footer-top"><div><div class="eyebrow">${copy.footer.kicker}</div><h2>${display(copy.footer.title)}</h2>${whatsappButton()}</div><a class="round-arrow" href="${L('/contact/')}" aria-label="${ui.contactPage}">${icon('arrow')}</a></div>
  <div class="container footer-bottom"><a class="wordmark" href="${L('/')}">FABRIZZIO<span class="wordmark-dot">.</span></a><p>${copy.footer.descriptor}<br/>${site.location} · ${copy.footer.worldwide}</p><div class="footer-links"><a href="${L('/work/')}">${copy.navigation.work}</a><a href="${L('/services/')}">${copy.navigation.services}</a>${language === 'en' ? englishNavLinks(route) : ''}<a href="${L('/expo/')}">${{es:'Stands',en:'Expo booths',pt:'Estandes'}[language]}</a><a href="${L('/lab/')}">${copy.navigation.lab}</a><a href="${L('/about/')}">${copy.navigation.about}</a><a href="/superflyer/">Superflyer</a><a href="${L('/contact/')}">${copy.navigation.contact}</a><a href="${L('/expo/')}">${{es:'Stands',en:'Exhibition &amp; 3D',pt:'Estandes'}[language]}</a><a href="/superflyer/">Superflyer</a></div><small>© ${new Date().getFullYear()} ${site.name}</small></div></footer>`;
}

function projectCard(project, large = false) {
  const label = project.gallery?.[0]?.label;
  const alt = label ? `${project.title} · ${label}` : `${project.title}`;
  const width = project.width || (project.thumbnail?.includes('/skylinq.') ? 1600 : project.thumbnail ? 1200 : undefined);
  const height = project.height || (project.thumbnail?.includes('/skylinq.') ? 1250 : project.thumbnail ? 938 : undefined);
  const image = project.thumbnail ? imageTag({ src: project.thumbnail, alt, width, height, loading: 'lazy', sizes: large ? imageSizes.hero : imageSizes.card }) : `<span class="project-image-fallback"><span class="eyebrow">${project.id} / ${project.label}</span><strong>${project.title}</strong><span class="fallback-mark" aria-hidden="true">FR.</span></span>`;
  const category = project.className.replace('project-', '');
  return `<a class="project-card ${large ? 'project-card-large' : ''}" data-project-category="${category}" href="${project.href}"><div class="project-art ${project.className}">${image}<span class="project-image-link" aria-hidden="true">${icon('arrow')}</span></div><div class="project-meta"><div><span class="eyebrow">${project.label}</span><h3>${project.title}</h3><p>${project.note}</p></div><span class="project-icon" aria-hidden="true">${icon('arrow')}</span></div></a>`;
}

function sectionIntro(kicker, title, action = '') { return `<div class="section-head"><div><div class="eyebrow">${kicker}</div><h2>${title}</h2></div>${action}</div>`; }

function heroAlbum() {
  if (!heroCovers.length) return '';
  return `<section class="hero-album" aria-label="Interactive project album">
    <div class="album-top"><span class="eyebrow">${copy.home.album.kicker}</span></div>
    <div class="album-stage" tabindex="0" role="region" aria-roledescription="carousel" aria-label="${ui.coverInstructions}">
      ${heroCovers.map((cover, index) => `<button class="album-card" type="button" data-cover-index="${index}" aria-label="${ui.select} ${cover.title}" aria-pressed="false"><span class="album-cover ${cover.theme}">${cover.thumbnail ? imageTag({ src: cover.thumbnail, alt: cover.title, width: cover.width, height: cover.height, loading: index === 0 ? 'eager' : 'lazy', sizes: imageSizes.album, fetchPriority: index === 0 ? 'high' : undefined }) : `<span class="album-cover-design" aria-hidden="true"><span class="album-cover-number">FR / ${cover.id}</span><span class="album-cover-orbit"></span></span>`}<span class="album-cover-overlay" aria-hidden="true"><span class="eyebrow">${cover.category}</span><strong>${cover.story}</strong><span class="album-overlay-title">${cover.title}</span></span></span></button>`).join('')}
    </div>
    <div class="album-bottom"><div class="album-readout" aria-live="polite"><span class="album-count" data-album-count>01 / ${String(heroCovers.length).padStart(2, '0')}</span><span class="album-current" data-album-title>${heroCovers[0].title}</span><span class="album-category" data-album-category>${heroCovers[0].category}</span></div><div class="album-controls"><button type="button" data-album-prev aria-label="${ui.previousCover}">${icon('up')}</button><button type="button" data-album-next aria-label="${ui.nextCover}">${icon('down')}</button></div></div>
    <div class="album-foot"><a href="${heroCovers[0].href}" data-album-link>${copy.home.album.projectLink} <span>${icon('arrow')}</span></a><button type="button" data-album-pause aria-pressed="false">${copy.home.album.pause}</button></div>
  </section>`;
}

function playlistWidget() {
  const playlist = playlistDetails();
  if (!playlist) return '';
  return `<section class="playlist-widget" id="playlist" aria-label="${copy.home.playlist.title}">
    <iframe title="${site.name} playlist on Spotify" src="${playlist.embed}" width="100%" height="152" style="border-radius:12px" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>
  </section>`;
}

const boothCopy = {
  en: { kicker: 'NODO3D / EXHIBITION DESIGN', title: 'Explore a stand.<br/><em>In your space.</em>', body: 'An interactive 3D and augmented reality viewer for exhibition booth design from Nodo3D. Explore the Gestecner concept, rotate the model, and see it in your space on a compatible device.', open: 'Explore in 3D', ar: 'View in your space', more: 'Discover the full project', hint: 'Drag to rotate · Pinch or scroll to zoom. AR requires a compatible mobile device.', loading: 'Loading the 3D viewer…', ready: 'The model is ready to explore.', error: 'The model could not load. Check your connection and try again.', alt: 'Gestecner exhibition booth concept' },
  es: { kicker: 'NODO3D / DISEÑO DE STANDS', title: 'Explora un stand.<br/><em>En tu espacio.</em>', body: 'Un visor interactivo 3D y de realidad aumentada para diseños de stands de Nodo3D. Explora el concepto Gestecner, gira el modelo y visualízalo en tu espacio desde un dispositivo compatible.', open: 'Explorar en 3D', ar: 'Ver en tu espacio', more: 'Descubrir el proyecto completo', hint: 'Arrastra para girar · Pellizca o desplaza para acercar. La realidad aumentada requiere un dispositivo móvil compatible.', loading: 'Cargando el visor 3D…', ready: 'El modelo está listo para explorar.', error: 'No se pudo cargar el modelo. Revisa tu conexión e intenta nuevamente.', alt: 'Concepto de stand Gestecner' },
  pt: { kicker: 'NODO3D / DESIGN DE ESTANDES', title: 'Explore um estande.<br/><em>No seu espaço.</em>', body: 'Um visualizador interativo 3D e de realidade aumentada para projetos de estandes da Nodo3D. Explore o conceito Gestecner, gire o modelo e veja a proposta no seu espaço em um dispositivo compatível.', open: 'Explorar em 3D', ar: 'Ver no seu espaço', more: 'Descobrir o projeto completo', hint: 'Arraste para girar · Use a pinça ou role para ampliar. A realidade aumentada requer um dispositivo móvel compatível.', loading: 'Carregando o visualizador 3D…', ready: 'O modelo está pronto para explorar.', error: 'Não foi possível carregar o modelo. Verifique sua conexão e tente novamente.', alt: 'Conceito de estande Gestecner' },
}[language];

function boothShowcase() {
  return `<section class="section container home-booth" id="nodo3d" aria-labelledby="booth-heading"><div class="booth-intro"><span class="eyebrow">${boothCopy.kicker}</span><h2 id="booth-heading">${boothCopy.title}</h2><p>${boothCopy.body}</p><a class="text-link" href="${L('/expo/')}">${boothCopy.more} <span>${icon('arrow')}</span></a></div><div class="booth-experience"><div class="booth-viewer" id="home-booth-viewer"><div class="booth-poster">${imageTag({ src: '/expo/assets/gestecner-op1-render.webp', alt: boothCopy.alt, width: 1800, height: 1004, loading: 'lazy', sizes: imageSizes.booth })}<button class="button button-dark" type="button" id="home-booth-load">${boothCopy.open} <span>${icon('arrow')}</span></button></div></div><p class="booth-status" id="home-booth-status" role="status" aria-live="polite"></p><p class="booth-hint">${boothCopy.hint}</p></div></section>`;
}

function home() {
  return `<main>
    <section class="hero container"><div class="hero-top"><div class="hero-identity"><span class="eyebrow status"><span class="status-dot"></span> ${copy.home.role}</span><span class="eyebrow hero-location">${copy.home.location}</span></div></div>
      <div class="hero-main"><div class="hero-copy"><h1>${display(copy.home.hero)}</h1>
      <div class="hero-bottom"><p>${copy.home.intro}</p><div class="hero-actions"><a class="button button-light" href="${L('/work/')}">${copy.home.exploreWorkButton} <span>${icon('arrow')}</span></a>${language === 'en' ? '<a class="text-link" href="/en/white-label-design/">White-label design</a><a class="text-link" href="/en/trade-show-booth-design/">Trade show booth design</a>' : ''}<a class="text-link" href="${L('/contact/')}">${copy.navigation.startProject} <span>${icon('arrow')}</span></a></div></div>
      </div><div class="hero-visual">${playlistWidget()}${heroAlbum()}</div></div>
      <div class="hero-showcase"><div class="showcase-grid">
        <a class="showcase-tile showcase-one" href="${L('/work/?disciplina=marca')}">${imageTag({ className: 'showcase-background', src: '/images/selected/black-sail/1.webp', width: 1536, height: 1024, alt: {en:'Black Sail sailboat mark',es:'Marca del velero de Black Sail',pt:'Marca do veleiro da Black Sail'}[language], loading: 'lazy', sizes: imageSizes.showcase })}<span>${copy.home.showcase.bigWords.join('<br/>')}</span></a>
        <a class="showcase-tile showcase-two" href="${L('/work/?disciplina=web')}">${imageTag({ className: 'showcase-background', src: '/images/work/skylinq.webp', width: 1600, height: 1250, alt: {en:'Skylinq Home website',es:'Sitio web de Skylinq Home',pt:'Site da Skylinq Home'}[language], loading: 'lazy', sizes: imageSizes.showcase })}<span class="outline-circle"></span><span class="showcase-label">${copy.home.showcase.middleLabel}</span></a>
        <a class="showcase-tile showcase-three" href="${L('/work/?disciplina=stands')}">${imageTag({ className: 'showcase-background', src: '/images/selected/casa-albirroja/expo-nocturna.webp', width: 1536, height: 1024, alt: {en:'Indufar Casa Albirroja exhibition stand',es:'Stand de Indufar · Casa Albirroja',pt:'Estande Indufar · Casa Albirroja'}[language], loading: 'lazy', sizes: imageSizes.showcase })}<span>F/<br/>R.</span><span class="showcase-label">${copy.home.showcase.rightLabel}</span></a>
      </div></div>
    </section>
    ${boothShowcase()}
    <section class="section container" id="work">${sectionIntro(copy.home.work.kicker, display(copy.home.work.title), `<a class="text-link" href="${L('/work/')}">${copy.home.work.allWorkLink} <span>${icon('arrow')}</span></a>`)}<div class="project-grid">${['foody','casa-albirroja','indufar-2026','gio-mobili'].map((slug) => projects.find((item) => item.slug === slug)).filter(Boolean).map((p, i) => projectCard(p, i === 0)).join('')}</div><p class="editorial-note">${copy.home.work.placeholderNote}</p></section>
    <section class="services-band"><div class="container">${sectionIntro(copy.home.services.kicker, display(copy.home.services.title))}<div class="service-rows">${serviceOptions.map(({ id, number, title, homeBody }) => `<a href="${L(`/services/#${id}`)}"><span>${number}</span><h3>${title}</h3><p>${homeBody}</p><b>${icon('arrow')}</b></a>`).join('')}</div></div></section>
    <section class="section container perspective"><div><div class="eyebrow">${copy.home.approach.kicker}</div><h2>${display(copy.home.approach.title)}</h2></div><div><p>${copy.home.approach.body}</p><a class="text-link" href="${L('/about/')}">${copy.home.approach.moreLink} <span>${icon('arrow')}</span></a></div></section>
    <section class="lab-teaser container"><div class="lab-number">FR—LAB / 001</div><div><div class="eyebrow">${copy.home.lab.kicker}</div><h2>${display(copy.home.lab.title)}</h2><p>${copy.home.lab.body}</p><a class="lab-teaser-link" href="${L('/lab/')}">${copy.home.lab.link} <span>${icon('arrow')}</span></a></div></section>
  </main>`;
}

function work() {
  const browser = workBrowser(projects, language);
  if (language !== 'en') return browser;
  return browser.replace('<p class="editorial-note">', `${englishWorkLead()}<p class="editorial-note">`);
}

function setMeta(attribute, name, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attribute}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, name);
    document.head.append(el);
  }
  el.setAttribute('content', content);
}

function applyRouteMeta(path, meta) {
  if (!meta) return;
  document.title = meta.title;
  setMeta('name', 'description', meta.description);
  setMeta('property', 'og:title', meta.title);
  setMeta('property', 'og:description', meta.description);
  setMeta('property', 'og:url', ORIGIN + path);
  setMeta('name', 'twitter:title', meta.title);
  setMeta('name', 'twitter:description', meta.description);
  if (meta.image) {
    const image = absoluteUrl(meta.image);
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:image:alt', meta.imageAlt || meta.title);
    if (meta.width) setMeta('property', 'og:image:width', String(meta.width));
    if (meta.height) setMeta('property', 'og:image:height', String(meta.height));
    setMeta('name', 'twitter:image', image);
    setMeta('name', 'twitter:image:alt', meta.imageAlt || meta.title);
    setMeta('name', 'twitter:card', Number(meta.width) >= 600 ? 'summary_large_image' : 'summary');
  }
  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.append(canonical);
  }
  canonical.href = ORIGIN + path;
}

function caseStudy(slug) {
  if (language === 'en' && englishCaseBody(slug)) {
    const study = englishCases[slug];
    applyRouteMeta(study.path, { title: study.title, description: study.description, image: study.image, imageAlt: study.name, width: 1280, height: 720 });
    return englishCaseBody(slug).replace(/^<main[^>]*>/, '<main class="case-page container">').replace(/<\/main>$/, '</main>');
  }
  const project = allProjects.find((item) => item.slug === slug);
  if (isHiddenProject(slug)) setMeta('name', 'robots', 'noindex, nofollow');
  if (!project) {
    applyRouteMeta(route, { title: `${ui.notFound} — ${site.name}`, description: copy.work.intro });
    setMeta('name', 'robots', 'noindex');
    return `<main class="inner-page container"><div class="page-intro"><div class="eyebrow">${ui.notFound}</div><h1>${ui.notFoundTitle}</h1><p>${copy.work.intro}</p><a class="text-link" href="${L('/work/')}">${copy.navigation.work} <span>${icon('arrow')}</span></a></div></main>`;
  }
  applyRouteMeta(L(`/work/${project.slug}/`), {
    title: caseMetaTitle(project, language),
    description: caseMetaDescription(project, language),
    image: project.thumbnail,
    imageAlt: project.title,
    width: project.width,
    height: project.height,
  });
  const backLabel = {en:'Back to projects', es:'Volver a proyectos', pt:'Voltar aos projetos'}[language];
  if (project.gallery) {
    return `<main class="case-page container">
      <a class="case-back text-link" href="${returnToProject(project.slug, language)}">← ${backLabel}</a>
      <header class="case-intro"><div class="eyebrow">${project.label}</div><h1>${project.title}</h1><p>${project.note}</p></header>
      ${caseGallery(project, language)}
      <p><a class="text-link" href="${L('/services/')}">${language === 'en' ? 'Services' : 'Servicios'}</a></p>
    </main>`;
  }
  const related = projects.filter(({ slug }) => slug !== project.slug).slice(0, 3);
  return `<main class="case-page container">
    <a class="case-back text-link" href="${returnToProject(project.slug, language)}">← ${backLabel}</a>
    <header class="case-intro"><div class="eyebrow">${project.label} · ${project.role}</div><h1>${project.title}</h1><p>${project.overview}</p></header>
    ${project.thumbnail ? `<figure class="case-image">${imageTag({ src: project.thumbnail, alt: `${project.title} · ${project.label}`, width: project.width || (project.thumbnail.includes('/skylinq.') ? 1600 : 1200), height: project.height || (project.thumbnail.includes('/skylinq.') ? 1250 : 938), loading: 'eager', sizes: imageSizes.case, fetchPriority: 'high' })}<figcaption>${project.source}</figcaption></figure>` : ''}
    <div class="case-details"><section><div class="eyebrow">Overview</div><p>${project.overview}</p></section><section><div class="eyebrow">Deliverables</div><ul>${project.deliverables.map((item) => `<li>${item}</li>`).join('')}</ul></section>${project.slug === 'client-logos' ? '' : `<section><div class="eyebrow">Project source</div><p>Selected work from ${project.source}.</p>${project.externalUrl ? `<a class="text-link" href="${project.externalUrl}" target="_blank" rel="noreferrer">${project.slug === 'skylinq' || project.slug === 'law-group' || project.slug === 'vista-digital' ? 'Visit website' : 'View profile'} <span>${icon('arrow')}</span></a>` : ''}</section>`}</div>
    <section class="case-related"><div class="section-head"><div><div class="eyebrow">More selected work</div><h2>Keep looking.</h2></div><a class="text-link" href="${L('/work/')}">All work <span>${icon('arrow')}</span></a></div><div class="project-grid">${related.map((item) => projectCard(item)).join('')}</div></section>
    <p><a class="text-link" href="${L('/services/')}">${language === 'en' ? 'Services' : 'Servicios'}</a></p>
  </main>`;
}

function services() { return `<main class="inner-page container"><div class="page-intro"><div class="eyebrow">${copy.services.kicker}</div><h1>${display(copy.services.title)}</h1><p>${copy.services.intro}</p></div><div class="services-list">${serviceOptions.map(({ id, number, title, body, items }) => {
  const more = language === 'en' && id === 'white-label' ? '<p><a href="/en/white-label-design/">White-label design for US and Canadian agencies</a></p>' : language === 'en' && id === 'spatial' ? '<p><a href="/en/trade-show-booth-design/">Trade show booth design for exhibit builders</a></p>' : '';
  return `<section id="${id}" class="service-detail"><span class="eyebrow">${number} / ${ui.service}</span><div><h2>${title}</h2><p>${body}</p><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>${more}</div><a class="round-arrow small" href="${L('/contact/')}" aria-label="${ui.inquire} ${title}">${icon('arrow')}</a></section>`;
}).join('')}</div><section class="monthly"><div class="eyebrow">${copy.services.monthlyKicker}</div><div><h2>${copy.services.monthlyTitle}</h2><p>${copy.services.monthlyBody}</p></div><a class="button button-dark" href="${L('/contact/')}">${copy.services.monthlyButton} <span>${icon('arrow')}</span></a></section><p class="editorial-note">${copy.services.note}</p>${language === 'es' ? '<p class="editorial-note">En inglés: <a href="/en/white-label-design/">diseño white-label para agencias</a> y <a href="/en/trade-show-booth-design/">diseño de stands para ferias</a>.</p>' : ''}</main>`; }

function about() { if (language === 'en') return englishAboutBody(); return `<main class="inner-page container"><div class="page-intro"><div class="eyebrow">${copy.about.kicker}</div><h1>${display(copy.about.title)}</h1><p>${copy.about.intro}</p></div><div class="about-layout"><figure class="about-portrait">${imageTag({ src: '/images/fabrizzio-x.webp', alt: 'Fabrizzio Ruiz', width: 400, height: 400, loading: 'eager' })}<figcaption><a href="https://x.com/fabrizzioruiz_">@fabrizzioruiz_</a></figcaption></figure><div class="about-copy"><div class="eyebrow">${copy.about.sectionKicker}</div><h2>${display(copy.about.sectionTitle)}</h2><p>${copy.about.paragraph1}</p><p>${copy.about.paragraph2}</p><p>${copy.about.paragraph3}</p><a class="text-link" href="${L('/contact/')}">${copy.about.contactLink} <span>${icon('arrow')}</span></a></div></div></main>`; }

function lab() {
  const texts = {
    es: ['Juegos, AR y experimentos', 'Proyectos que estoy desarrollando y explorando.', 'En proceso', 'Abrir proyecto'],
    en: ['Games, AR and experiments', 'Projects I am developing and exploring.', 'In progress', 'Open project'],
    pt: ['Jogos, AR e experimentos', 'Projetos que estou desenvolvendo e explorando.', 'Em desenvolvimento', 'Abrir projeto'],
  }[language];
  const entries = [
    ['Stickman Bowman', 'Juego de arquería en el navegador.', 'https://contactonodo3d-byte.github.io/Stickman-Bowman---Classic/', true],
    ['Hordes', 'Arena de hordas con facciones, reclutamiento y batallas.', 'https://contactonodo3d-byte.github.io/hordes-io/', true],
    ['Foody AR Farm', 'Juego de granja en realidad aumentada.', '/lab/foody-ar-game/'],
    ['Gestecner · 3D / AR', 'Visor interactivo de un stand con realidad aumentada.', '/expo/gestecner/'],
    ['Foody · Exhibidor AR', 'Exhibidor de producto para explorar en 3D y AR.', '/3d/foody-exhibidor/'],
    ['Honor X7d · Drop Challenge', 'Experiencia interactiva de marca.', 'https://contactonodo3d-byte.github.io/honor-x7d-drop-challenge/'],
    ['Open Devil', 'Simulador de una IA fuera de control, inspirado en Plague Inc.', 'https://contactonodo3d-byte.github.io/open-devil/'],
    ['NODO3D', 'Proyecto de visualización 3D y AR.', 'https://github.com/contactonodo3d-byte/NODO3D'],
    ['Vista Digital V2', 'Concepto web para explorar y revisar.', 'https://github.com/contactonodo3d-byte/vista-digital-v2-preview'],
  ];
  const summaries = {
    en: ['Browser archery game.','Horde arena with factions, recruitment and battles.','An augmented-reality farming game.','Interactive exhibition stand viewer with augmented reality.','A product display to explore in 3D and AR.','An interactive brand experience.','A rogue-AI simulator inspired by Plague Inc.','A 3D and AR visualization project.','A website concept for exploration and feedback.'],
    pt: ['Jogo de arco e flecha no navegador.','Arena de hordas com facções, recrutamento e batalhas.','Um jogo de fazenda em realidade aumentada.','Visualizador interativo de estande com realidade aumentada.','Expositor de produto para explorar em 3D e AR.','Uma experiência interativa de marca.','Simulador de uma IA fora de controle, inspirado em Plague Inc.','Um projeto de visualização 3D e AR.','Conceito de site para explorar e avaliar.'],
  };
  return `<main class="lab-projects container"><header><h1>Lab</h1><h2>${texts[0]}</h2><p>${texts[1]}</p></header><div class="lab-entry-grid">${entries.map(([title,summary,url,wip], index) => `<article class="lab-entry"><h3>${title}</h3>${wip ? `<p class="lab-status">${texts[2]}</p>` : ''}<p>${summaries[language]?.[index] || summary}</p><a class="text-link" href="${url.startsWith('/') ? L(url) : url}">${texts[3]} <span aria-hidden="true">${icon('arrow')}</span></a></article>`).join('')}</div></main>`;
}

function contact() {
  const form = copy.contact.form;
  return `<main class="inner-page container contact-layout">
    <div class="page-intro">
      <div class="eyebrow">${copy.contact.kicker}</div>
      <h1>${display(copy.contact.title)}</h1>
      <p>${copy.contact.intro}</p>
      ${whatsappButton()}<div class="contact-direct"><span class="eyebrow">${copy.contact.emailLabel}</span><span>${isPlaceholderEmail ? copy.contact.emailMissing : `<a href="mailto:${site.email}">${site.email}</a>`}</span></div>
    </div>
    <form class="contact-form" id="contact-form">
      <label>${form.name}<input name="name" type="text" autocomplete="name" required placeholder="${form.namePlaceholder}" /></label>
      <label>${form.email}<input name="email" type="email" autocomplete="email" required placeholder="${form.emailPlaceholder}" /></label>
      <label>${form.company}<input name="company" type="text" autocomplete="organization" placeholder="${form.optional}" /></label>
      <label>${form.projectType}<select name="projectType" required><option value="" disabled selected>${form.projectTypePlaceholder}</option>${form.projectTypes.map((type) => `<option>${type}</option>`).join('')}</select></label>
      <label>${form.budget}<select name="budget"><option value="" disabled selected>${form.budgetPlaceholder}</option>${form.budgetRanges.map((range) => `<option>${range}</option>`).join('')}</select></label>
      <label>${form.timeline}<input name="timeline" type="text" placeholder="${form.timelinePlaceholder}" /></label>
      <label class="full">${form.message}<textarea name="message" rows="5" required placeholder="${form.messagePlaceholder}"></textarea></label>
      <button class="button button-light" type="submit">${form.submit} <span>${icon('arrow')}</span></button>
      <p class="form-message" id="form-message" role="status"></p>
    </form>
  </main>`;
}

const legacyProject = route === '/projects/' || route === '/projects/index.html';
if (legacyProject) {
  const slug = new URLSearchParams(location.search).get('project');
  const target = slug && /^[a-z0-9-]+$/.test(slug) ? `/work/${slug}/` : '/work/';
  location.replace(target + location.hash);
}
const caseSlug = route.match(/^\/work\/([a-z0-9-]+)\/$/)?.[1];
const pages = { '/': home, '/index.html': home, '/work/': work, '/services/': services, '/lab/': lab, '/about/': about, '/contact/': contact, '/white-label-design/': () => whiteLabelBody(), '/trade-show-booth-design/': () => tradeShowBody() };
const render = caseSlug
  ? () => caseStudy(caseSlug)
  : (pages[route] || (() => `<main class="inner-page container not-found"><div class="eyebrow">404 / ${ui.notFound}</div><h1>${ui.notFoundTitle}</h1><a class="button button-light" href="${L('/')}">${ui.backHome.replace('↗', icon('arrow'))}</a></main>`));
if (app && !legacyProject) {
  if (!caseSlug) applyRouteMeta(L(route === '/index.html' ? '/' : route), metaFor(language, route === '/index.html' ? '/' : route));
  app.innerHTML = header() + render() + footer();
}
applyContactIcons();
setupMediaViewer(language);
const mainContent = app.querySelector('main');
if (mainContent) {
  mainContent.id = 'main-content';
  mainContent.tabIndex = -1;
  const skip = document.createElement('a');
  skip.className = 'skip-link';
  skip.href = location.pathname + location.search + '#main-content';
  skip.textContent = ({ en: 'Skip to content', es: 'Ir al contenido', pt: 'Ir para o conteúdo' })[language];
  skip.addEventListener('click', event => {
    event.preventDefault();
    mainContent.focus();
    mainContent.scrollIntoView();
  });
  app.prepend(skip);
}

const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? ui.closeMenu : ui.openMenu);
  mobileNav.hidden = !open;
});

if (route === '/work/') {
  const initialMotion = location.hash === '#motion';
  window.addEventListener('hashchange', () => {
    if ((location.hash === '#motion') !== initialMotion) location.reload();
  });
  if (location.hash.startsWith('#proyecto-')) {
    const card = document.getElementById(location.hash.slice(1));
    card?.focus({ preventScroll: true });
    card?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }
}
function setupHeroAlbum() {
  const album = document.querySelector('.hero-album');
  if (!album) return;

  const stage = album.querySelector('.album-stage');
  const cards = [...album.querySelectorAll('.album-card')];
  const count = cards.length;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const positions = {
    0: { y: 0, scale: 1, z: 10, opacity: 1 },
    1: { y: -55, scale: .94, z: 9, opacity: 1 },
    2: { y: -106, scale: .88, z: 8, opacity: 1 },
    3: { y: -150, scale: .82, z: 7, opacity: 1 },
    '-1': { y: 310, scale: 1.04, z: 11, opacity: 1 },
    '-2': { y: 490, scale: 1.08, z: 6, opacity: 0 },
    '-3': { y: 570, scale: 1.1, z: 5, opacity: 0 },
  };

  let active = 0;
  let hovering = false;
  let focused = false;
  let visible = true;
  let manualPause = reducedMotion;
  let pauseUntil = 0;
  let wheelDelta = 0;
  let lastWheel = 0;
  let pointerStart = null;
  let suppressClick = false;
  let releaseTimer = null;

  function setDragOffset(pixels) {
    const limited = Math.max(-220, Math.min(220, pixels));
    cards.forEach((card) => card.style.setProperty('--album-drag', `${limited}px`));
  }

  function settleDrag(change) {
    stage.classList.remove('is-dragging');
    album.classList.remove('is-dragging');
    album.classList.add('is-releasing');
    pauseUntil = Date.now() + 4000;

    // Establish the last dragged position with transitions enabled before
    // moving to the next cover. Otherwise the browser coalesces both states
    // and the release appears to snap.
    void stage.offsetWidth;
    requestAnimationFrame(() => {
      if (change) step(change);
      setDragOffset(0);
      window.clearTimeout(releaseTimer);
      releaseTimer = window.setTimeout(() => album.classList.remove('is-releasing'), reducedMotion ? 0 : 760);
    });
  }

  function render() {
    cards.forEach((card, index) => {
      let distance = (index - active + count) % count;
      if (distance > Math.floor(count / 2)) distance -= count;
      const position = positions[distance] || { y: 490, scale: .8, z: 1, opacity: 0 };
      const previous = Number(card.dataset.distance);
      const wrapping = card.dataset.distance !== undefined && Math.abs(previous - distance) > 3;
      if (wrapping) card.classList.add('is-wrapping');
      card.style.setProperty('--album-y', `${position.y}px`);
      card.style.setProperty('--album-scale', position.scale);
      card.style.setProperty('--album-opacity', wrapping ? 0 : position.opacity);
      card.style.zIndex = position.z;
      card.dataset.distance = distance;
      card.classList.toggle('is-active', distance === 0);
      card.setAttribute('aria-pressed', String(distance === 0));
      if (wrapping) requestAnimationFrame(() => requestAnimationFrame(() => {
        card.classList.remove('is-wrapping');
        card.style.setProperty('--album-opacity', position.opacity);
      }));
    });

    const cover = heroCovers[active];
    album.querySelector('[data-album-count]').textContent = `${String(active + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
    album.querySelector('[data-album-title]').textContent = cover.title;
    album.querySelector('[data-album-category]').textContent = cover.category;
    album.querySelector('[data-album-link]').href = cover.href;
  }

  function select(index) {
    active = (index + count) % count;
    pauseUntil = Date.now() + 4000;
    render();
  }

  function step(direction) { select(active + direction); }
  function tick() {
    if (manualPause || hovering || focused || pointerStart || !visible || document.hidden || Date.now() < pauseUntil) return;
    active = (active + 1) % count;
    render();
  }

  album.addEventListener('mouseenter', () => { hovering = true; album.classList.add('is-hovered'); });
  album.addEventListener('mouseleave', () => { hovering = false; album.classList.remove('is-hovered'); });
  album.addEventListener('focusin', () => { focused = true; album.classList.add('is-hovered'); });
  album.addEventListener('focusout', (event) => {
    if (album.contains(event.relatedTarget)) return;
    focused = false;
    album.classList.remove('is-hovered');
  });

  cards.forEach((card, index) => card.addEventListener('click', (event) => {
    if (suppressClick) { event.preventDefault(); event.stopPropagation(); return; }
    select(index);
  }));
  album.querySelector('[data-album-prev]').addEventListener('click', () => step(-1));
  album.querySelector('[data-album-next]').addEventListener('click', () => step(1));
  album.querySelector('[data-album-pause]').addEventListener('click', (event) => {
    manualPause = !manualPause;
    event.currentTarget.setAttribute('aria-pressed', String(manualPause));
    event.currentTarget.textContent = manualPause ? copy.home.album.play : copy.home.album.pause;
  });

  album.addEventListener('wheel', (event) => {
    event.preventDefault();
    event.stopPropagation();
    const now = Date.now();
    if (now - lastWheel > 220) wheelDelta = 0;
    lastWheel = now;
    const rawDelta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    const delta = rawDelta * (event.deltaMode === 1 ? 24 : event.deltaMode === 2 ? 300 : 1);
    wheelDelta += delta;
    const threshold = 70;
    if (Math.abs(wheelDelta) < threshold) return;
    const direction = Math.sign(wheelDelta);
    const steps = Math.min(3, Math.floor(Math.abs(wheelDelta) / threshold));
    wheelDelta -= direction * steps * threshold;
    step(direction * steps);
  }, { passive: false, capture: true });

  stage.addEventListener('pointerdown', (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    window.clearTimeout(releaseTimer);
    album.classList.remove('is-releasing');
    pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY, axis: null, dragging: false };
  });
  stage.addEventListener('dragstart', (event) => event.preventDefault());
  window.addEventListener('pointermove', (event) => {
    if (!pointerStart || event.pointerId !== pointerStart.id) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    if (!pointerStart.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 7) {
      pointerStart.axis = Math.abs(dy) >= Math.abs(dx) ? 'y' : 'x';
      pointerStart.dragging = true;
      stage.classList.add('is-dragging');
      album.classList.add('is-dragging');
    }
    if (!pointerStart.dragging) return;
    event.preventDefault();
    setDragOffset((pointerStart.axis === 'y' ? dy : dx) * .8);
  });
  window.addEventListener('pointerup', (event) => {
    if (!pointerStart || event.pointerId !== pointerStart.id) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    const axis = pointerStart.axis || (Math.abs(dy) >= Math.abs(dx) ? 'y' : 'x');
    const movement = axis === 'x' ? dx : dy;
    const wasDragging = pointerStart.dragging || Math.abs(movement) > 25;
    pointerStart = null;
    if (!wasDragging) return;
    suppressClick = true;
    window.setTimeout(() => { suppressClick = false; }, 550);
    let change = 0;
    if (Math.abs(movement) > 25) {
      const steps = Math.min(3, Math.max(1, Math.round(Math.abs(movement) / 110)));
      change = (axis === 'y' ? Math.sign(movement) : -Math.sign(movement)) * steps;
    }
    settleDrag(change);
  });
  window.addEventListener('pointercancel', () => {
    if (!pointerStart) return;
    pointerStart = null;
    settleDrag(0);
  });
  window.addEventListener('blur', () => {
    if (!pointerStart) return;
    pointerStart = null;
    settleDrag(0);
  });
  stage.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') { event.preventDefault(); step(1); }
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: .1 }).observe(album);
  }
  const pauseButton = album.querySelector('[data-album-pause]');
  pauseButton.setAttribute('aria-pressed', String(manualPause));
  if (manualPause) pauseButton.textContent = copy.home.album.play;
  render();
  window.setInterval(tick, 2600);
}

function setupAlbumTints() {
  document.querySelectorAll('.album-cover img').forEach((image) => {
    const applyTint = () => {
      if (!image.naturalWidth) return;
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 32;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) return;
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      let pixels;
      try { pixels = context.getImageData(0, 0, canvas.width, canvas.height).data; } catch { return; }
      const hues = Array.from({ length: 24 }, () => ({ weight: 0, r: 0, g: 0, b: 0, count: 0 }));
      let neutral = { r: 0, g: 0, b: 0, count: 0 };
      for (let i = 0; i < pixels.length; i += 16) {
        const r = pixels[i]; const g = pixels[i + 1]; const b = pixels[i + 2];
        const max = Math.max(r, g, b); const min = Math.min(r, g, b);
        const saturation = max ? (max - min) / max : 0;
        const luminance = (r * .2126 + g * .7152 + b * .0722) / 255;
        if (saturation > .2 && luminance > .12 && luminance < .94) {
          const delta = max - min;
          let hue = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
          hue = ((hue * 60 + 360) % 360);
          const bucket = hues[Math.floor(hue / 15) % hues.length];
          bucket.weight += saturation * (1 - Math.abs(luminance - .55) * .25);
          bucket.r += r; bucket.g += g; bucket.b += b; bucket.count += 1;
        } else if (luminance > .18 && luminance < .85) {
          neutral.r += r; neutral.g += g; neutral.b += b; neutral.count += 1;
        }
      }
      const dominant = hues.reduce((best, bucket) => bucket.weight > best.weight ? bucket : best, hues[0]);
      const color = dominant.count
        ? [dominant.r, dominant.g, dominant.b].map((channel) => Math.round(channel / dominant.count))
        : neutral.count ? [neutral.r, neutral.g, neutral.b].map((channel) => Math.round(channel / neutral.count)) : [80, 80, 80];
      const overlay = image.closest('.album-cover')?.querySelector('.album-cover-overlay');
      if (!overlay) return;
      overlay.style.setProperty('--cover-wash', `rgba(${color.join(',')},.84)`);
      overlay.style.setProperty('--cover-wash-soft', `rgba(${color.join(',')},.4)`);
    };
    if (image.complete) applyTint();
    else image.addEventListener('load', applyTint, { once: true });
  });
}

setupHeroAlbum();
setupAlbumTints();

document.querySelector('#contact-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const status = document.querySelector('#form-message');
  if (isPlaceholderEmail) {
    status.textContent = ui.emailSetup;
    return;
  }
  const data = new FormData(event.currentTarget);
  const subject = encodeURIComponent(`${copy.contact.kicker}: ${data.get('name')}`);
  const body = encodeURIComponent(`Name: ${data.get('name')}\nEmail: ${data.get('email')}\nCompany: ${data.get('company')}\nProject: ${data.get('projectType')}\nBudget: ${data.get('budget')}\nTimeline: ${data.get('timeline')}\n\n${data.get('message')}`);
  location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
  status.textContent = ui.emailPrepared;
});

const boothButton = document.querySelector('#home-booth-load');
boothButton?.addEventListener('click', async () => {
  const shell = document.querySelector('#home-booth-viewer');
  const status = document.querySelector('#home-booth-status');
  boothButton.disabled = true;
  status.textContent = boothCopy.loading;
  let viewer;
  const fail = () => {
    viewer?.remove();
    shell.querySelector('.booth-poster').hidden = false;
    boothButton.disabled = false;
    status.textContent = boothCopy.error;
  };
  try {
    await import('@google/model-viewer');
    viewer = document.createElement('model-viewer');
    for (const [key, value] of Object.entries({ src: '/expo/assets/model.glb', 'ios-src': '/expo/assets/model.usdz', alt: boothCopy.alt, ar: '', 'ar-modes': 'webxr scene-viewer quick-look', 'camera-controls': '', 'shadow-intensity': '1', exposure: '0.9' })) viewer.setAttribute(key, value);
    const arButton = document.createElement('button');
    arButton.type = 'button';
    arButton.slot = 'ar-button';
    arButton.className = 'button button-dark booth-ar';
    arButton.textContent = boothCopy.ar;
    viewer.append(arButton);
    viewer.addEventListener('load', () => { status.textContent = boothCopy.ready; }, { once: true });
    viewer.addEventListener('error', fail, { once: true });
    viewer.addEventListener('ar-status', (event) => { if (event.detail.status === 'failed') status.textContent = boothCopy.error; });
    shell.querySelector('.booth-poster').hidden = true;
    shell.append(viewer);
  } catch { fail(); }
});
