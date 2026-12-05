// Builds the static NovoTime site into dist/.
// Copies site/ as is, then generates the subpages from the copy in content/
// and Diana's verbatim service lists in site/services.html.
// Run: node --experimental-strip-types build-site.mts
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, readdirSync, existsSync } from 'node:fs';
import { VALUES } from './content/values.ts';
import { FAQ } from './content/faq.ts';

const SRC = 'site', OUT = 'dist';
rmSync(OUT, { recursive: true, force: true });
cpSync(SRC, OUT, { recursive: true });
const read = (f: string) => readFileSync(`${SRC}/${f}`, 'utf8');
// Diana's brand font, Questa Grande Light (licensed MyFonts webfont, notice in assets/n30.css), set ahead of the stand in serifs
mkdirSync(`${OUT}/assets/fonts`, { recursive: true });
// 12/3: body text back on Manrope per Diana's 12/2 feedback; Questa Grande stays on headings
for (const f of ['questa-grande-light.woff2', 'questa-grande-light.woff', 'questa-regular.woff2', 'questa-medium.woff2']) if (existsSync(`public/fonts/${f}`)) cpSync(`public/fonts/${f}`, `${OUT}/assets/fonts/${f}`);
for (const f of ['site.css', 'pages.css', 'n30.css', 'n1201.css', 'n1202.css']) {
  const p = `${OUT}/assets/${f}`;
  writeFileSync(p, readFileSync(p, 'utf8').replaceAll('Newsreader,', 'QuestaGrandeLight,Newsreader,').replaceAll("'Bodoni Moda'", "QuestaGrandeLight,'Bodoni Moda'"));
}
// link preview image for Slack, texts, email and social (1200 x 630, stored as base64 text in brand/og/)
// SITE is the address previews load the image from; switch it to https://novo-time.com at launch
const SITE = 'https://novotime-site.vercel.app';
writeFileSync(`${OUT}/assets/og.png`, Buffer.from(readdirSync('brand/og').sort().map(f => readFileSync(`brand/og/${f}`, 'utf8')).join('').replace(/\s+/g, ''), 'base64'));
const og = (title: string, desc: string) => `<meta property="og:type" content="website"><meta property="og:site_name" content="NovoTime"><meta property="og:title" content="${title}">${desc ? `<meta property="og:description" content="${desc}">` : ''}<meta property="og:image" content="${SITE}/assets/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="NovoTime. Independent by design. Personal by nature."><meta name="twitter:card" content="summary_large_image">`;
// Diana spells it advisor everywhere; the legal disclosure keeps its regulatory wording
const advisor = (s: string) => s.split(/(<p class="disc">[\s\S]*?<\/p>)/).map(p => p.startsWith('<p class="disc">') ? p : p.replace(/([Aa])dviser/g, '$1dvisor')).join('');
const write = (f: string, s: string) => writeFileSync(`${OUT}/${f}`, advisor(s));
const E = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/’/g, '&rsquo;').replace(/‘/g, '&lsquo;').replace(/“/g, '&ldquo;').replace(/”/g, '&rdquo;');


// line icons, drawn on a 24 grid, stroke only
const IC: Record<string, string> = {
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="M8 7h7M8 11h7"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  bank: '<path d="M3 9l9-5 9 5"/><path d="M4 9h16"/><path d="M6 9v8M10 9v8M14 9v8M18 9v8"/><path d="M3 20h18"/>',
  house: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/>',
  chart: '<path d="M4 4v16h16"/><path d="M7 15l4-4 3 3 5-6"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="1"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 12h5M10 16h5"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  folder: '<path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  arrows: '<path d="M4 8h15l-3-3M20 16H5l3 3"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c2.8 0 5 2.2 5 5"/>',
  person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>',
  scale: '<path d="M12 4v16M7 20h10M4 7h16"/><path d="M6 7l-3 6a3 3 0 0 0 6 0zM18 7l-3 6a3 3 0 0 0 6 0z"/>',
  building: '<path d="M5 21V4h9v17M14 9h5v12"/><path d="M8 8h3M8 12h3M8 16h3M3 21h18"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="1"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M14 9l2 2"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  plane: '<path d="M3 12l18-8-5 17-4-7z"/><path d="M12 14l9-10"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
};
const icon = (k: string) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;

// Diana's 11/30 taglines and wording
const TAGLINES = ['Your finances, organized and current.', 'Your taxes, planned throughout the year.', 'Your insurance, thoughtfully coordinated.', 'Your investment picture, consolidated.',
  'Your wishes, carried into action.', 'Your records, secure and within reach.', 'Your family&rsquo;s values, shared across generations.', 'Your next generation, financially prepared.', 'Your homes and travel, managed with care.'];
const wording = (t: string) => t.replace('in coordination with your tax preparer.', 'in coordination with your CPA.').replace('external investment advisers', 'external investment advisors');
const svcSrc = wording(read('services.html'));
const SLUGS = ['financial-administration', 'tax-and-compliance', 'risk-and-insurance', 'investment-coordination', 'estate-and-legal',
  'documents-and-information', 'governance-and-philanthropy', 'next-generation-education', 'travel-and-property'];
const blocks = [...svcSrc.matchAll(/<h3>(.*?)<\/h3><p class="g">(.*?)<\/p><\/div><ul>(.*?)<\/ul>/g)];
// 12/2: Diana's shorter description goes above each list; short is the one line blurb on the homepage panel
const DESC = [
  'We maintain a complete set of books in QuickBooks and serve as your personal controller, providing regular financial reports. Each property and entity is tracked separately and rolled into one consolidated view.',
  'Tax planning is a year-round effort. We identify tax-saving opportunities, meet regularly with your CPA, and review your returns independently before they are filed.',
  'Every policy, renewal, and claim is tracked in one place and reviewed regularly with your insurance professionals. When you buy or sell an asset, we promptly coordinate updates to your coverage, so nothing gets missed.',
  'We consolidate reporting from your investment providers into one clear picture and handle the administrative details, documents, and deadlines.',
  'We coordinate with your attorneys throughout the year so tax and legal planning work in tandem. When a legal change is needed, we follow through to make sure it is carried out.',
  'Your documents are organized in a secure, centralized repository, and your logins in an encrypted password vault, keeping essential information within reach for you and those you authorize.',
  'Your family decides what matters. We handle the coordination and execution, working alongside your philanthropic, tax, legal, and investment advisors.',
  'Financial education built around your family, at the pace and depth that suits each person.',
  'We coordinate your homes and travel with trusted professionals, vet vendors, and review invoices, so convenience never quietly becomes expensive.'];
const SHORT = ['Books kept current all year and bills paid on time, with NovoTime as your family&rsquo;s controller.', 'Everything your CPA needs arrives complete, organized, and on time.',
  'Every policy, renewal, and claim tracked in one place and reviewed on a regular schedule.', 'One consolidated picture of your investments, with the paperwork and deadlines handled by us.',
  'When something calls for a legal change, we make certain it is executed.', 'One secure repository, so the document you need is always at your fingertips.',
  'Your family decides what matters; the machinery of acting on it sits with us.', 'Financial literacy built around your family, at a pace that suits each person.', 'Vendors vetted and invoices reviewed, so convenience never quietly becomes expensive.'];
const SV = SLUGS.map((slug, k) => ({ slug, name: blocks[k][1], tag: TAGLINES[k], desc: DESC[k], short: SHORT[k], items: [...blocks[k][3].matchAll(/<li>(.*?)<\/li>/g)].map(m => m[1]) }));

const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;1,6..96,400&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Manrope:wght@400;500;600;700&family=Caveat:wght@500&display=swap" rel="stylesheet">';
const DISC = svcSrc.match(/<p class="disc">[\s\S]*?<\/p>/)![0];

function page(title: string, on: string, body: string, p = '', desc = '', hdr = 'dark') {
  const nav = [['s', 'services.html', 'Services'], ['a', 'about.html', 'About'], ['c', 'contact.html', 'Contact Us']]
    .map(([k, h, t]) => `<a href="${p}${h}"${k === on ? ' class="on"' : ''}>${t}</a>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | NovoTime</title>${desc ? `<meta name="description" content="${desc}">` : ''}${og(`${title} | NovoTime`, desc)}
<link rel="icon" href="${p}assets/nt-mark.svg">${FONTS}<link rel="stylesheet" href="${p}assets/site.css"><link rel="stylesheet" href="${p}assets/pages.css"><link rel="stylesheet" href="${p}assets/n30.css"><link rel="stylesheet" href="${p}assets/n1201.css"><link rel="stylesheet" href="${p}assets/n1202.css"><link rel="stylesheet" href="${p}assets/n1203.css"></head><body class="sub">
<header class="top ${hdr}"><a class="lk" href="${p}index.html"><img src="${p}assets/nt-mark.svg" alt=""><span>NovoTime</span></a><nav class="main">${nav}</nav></header>
${body}
<footer><div class="w"><div class="cols"><div><a class="lk" href="${p}index.html"><img src="${p}assets/nt-mark.svg" alt=""><span>NovoTime</span></a><p class="tag">Independent by design. Personal by nature.</p></div>
<div class="fl"><a href="${p}services.html">Services</a><a href="${p}about.html">About</a><a href="${p}contact.html">Contact Us</a></div>
<div>9375 Burt St., Suite 202<br>Omaha, NE 68114<br><a href="tel:+14022398086">402-239-8086</a><br><a href="mailto:contact@novo-time.com">contact@novo-time.com</a></div></div>
${DISC}<div class="bot">&copy; NovoTime LLC</div></div></footer><script src="${p}assets/site.js"></script><script src="${p}assets/ribbon.js"></script></body></html>
`;
}
// 12/2: each page closes with its own line, so the bottom band is not the same everywhere
// 12/5: every page ends on the same call to action, with its own line above it
const cta = (p = '', eb = '', btn = 'Start a conversation', h = 'Let&rsquo;s make time<br>for <em>what matters.</em>') => `<section class="cta"><div class="w">${eb ? `<p class="eyebrow reveal">${eb}</p>` : ''}<h2 class="reveal">${h}</h2><a class="btn reveal" href="${p}contact.html">${btn}</a></div></section>`;
const phead = (h1: string, lt = false, sub = '', v = '') => `<section class="phead${lt ? ' lt' : ''}${v ? ' ' + v : ''}"><canvas id="c" data-v="flow"${lt ? ' data-t="light"' : ''} aria-hidden="true"></canvas><div class="w"><h1>${h1}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div></section>`;
const faq = (items: any[]) => items.map(q => `<details class="qa reveal"><summary>${E(q.q)}</summary><p>${E(q.a)}</p></details>`).join('');

// services: one page, a grid of the nine services; opening one shows what is included in a panel under its row (Diana 11/30)
const sitems = SV.map((s, k) => `<button type="button" class="sc reveal" id="${s.slug}" data-d="${(k % 3) * 100}" aria-expanded="false" aria-controls="p-${s.slug}"><span class="t">${s.name}</span><span class="g">${s.tag}</span></button>` +
  `<div class="sp" id="p-${s.slug}" hidden><div class="spi"><p class="spe">What&rsquo;s Included</p><p class="lead">${s.desc}</p><ul>${s.items.map(t => `<li>${t}</li>`).join('')}</ul></div></div>`).join('');
const sopen = `<script>(function(){var cs=[].slice.call(document.querySelectorAll('.sc'));function join(c){var p=document.getElementById('p-'+c.id),g=c.parentNode.getBoundingClientRect(),r=c.getBoundingClientRect();p.style.borderRadius=(r.left-g.left<4?'0':'6px')+' '+(g.right-r.right<4?'0':'6px')+' 6px 6px'}function show(c,go){cs.forEach(function(x){var on=x===c&&x.getAttribute('aria-expanded')!=='true';x.setAttribute('aria-expanded',on);x.classList.toggle('on',on);document.getElementById('p-'+x.id).hidden=!on;if(on)join(x)});if(go&&c)c.scrollIntoView({behavior:'smooth',block:'start'})}cs.forEach(function(c){c.addEventListener('click',function(){show(c);if(c.classList.contains('on'))history.replaceState(null,'','#'+c.id)})});function hash(){var c=document.getElementById(location.hash.slice(1));if(c&&c.classList.contains('sc')){cs.forEach(function(x){x.setAttribute('aria-expanded','false')});show(c,true)}}addEventListener('hashchange',hash);addEventListener('resize',function(){var c=document.querySelector('.sc.on');if(c)join(c)});if(location.hash)hash()})()</script>`;
write('services.html', page('Our Services', 's', phead('Our Services', false, 'We begin with the services that matter most to you, and grow with you as your needs change.', 'flip') +
  `<section class="slist"><div class="w"><div class="sg">${sitems}</div></div></section>${sopen}` + cta('', 'Support built around you starts here'),
  '', 'The nine services NovoTime provides to families, from financial administration to travel and property.'));
// old service page addresses send visitors to their section of the services page
mkdirSync(`${OUT}/services`, { recursive: true });
for (const s of SV) writeFileSync(`${OUT}/services/${s.slug}.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=../services.html#${s.slug}"><link rel="canonical" href="../services.html#${s.slug}"><title>${s.name} | NovoTime</title></head><body><a href="../services.html#${s.slug}">${s.name}</a></body></html>\n`);

// about: team first, built from Diana's working copy
// small line illustrations for the three roles, drawn in gold over the navy tiles
const S = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const F = 'class="fo" fill="currentColor" fill-opacity=".12"';
const PZ = 'M0 0H22C22 -10 38 -10 38 0H60V22C70 22 70 38 60 38V60H38C38 50 22 50 22 60H0V38C10 38 10 22 0 22Z';
const ROLE_ART = [
  `<svg viewBox="0 0 200 170" aria-hidden="true"><g ${S}><path ${F} d="M18 128Q58 112 100 126Q142 112 182 128V46Q142 30 100 44Q58 30 18 46Z"/><path d="M100 44V126"/><path d="M32 62Q58 55 86 61M32 78Q58 71 86 77M32 94Q58 87 86 93M32 110Q50 105 70 108"/><path class="tk" d="M114 63l6 6 11 -12M114 85l6 6 11 -12M114 107l6 6 11 -12"/><path d="M140 64Q154 59 168 61M140 86Q154 81 168 83M140 108Q150 104 160 105"/><path ${F} d="M150 156L190 92l8 5 -40 64 -10 3z"/><path d="M186 98l8 5"/></g></svg>`,
  `<svg viewBox="0 0 200 180" aria-hidden="true"><g ${S}><path transform="translate(34 46)" d="${PZ}"/><path transform="translate(94 46)" d="${PZ}"/><path transform="translate(34 106)" d="${PZ}"/><g class="drop"><path ${F.replace('.12', '.3')} transform="translate(112 112) rotate(9)" d="${PZ}"/></g><path class="spark" d="M150 100l4 -10M164 104l9 -6M136 98l-2 -10"/></g></svg>`,
  `<svg viewBox="0 0 200 170" aria-hidden="true"><g ${S}><rect x="88" y="14" width="24" height="20" rx="6"/><rect x="28" y="40" width="22" height="20" rx="6" transform="rotate(-28 39 50)"/><rect x="150" y="40" width="22" height="20" rx="6" transform="rotate(28 161 50)"/><path ${F} d="M100 46C150 46 162 66 162 86C162 108 136 124 100 124C64 124 38 108 38 86C38 66 50 46 100 46Z"/><rect x="18" y="104" width="22" height="20" rx="6" transform="rotate(22 29 114)"/><rect x="160" y="104" width="22" height="20" rx="6" transform="rotate(-22 171 114)"/><rect x="88" y="136" width="24" height="20" rx="6"/><g class="papers"><path d="M66 78l22 -6 6 20 -22 6zM106 70l22 4 -4 20 -22 -4z"/><path d="M71 85l12 -3M110 79l12 2"/><circle cx="132" cy="104" r="6"/><circle cx="72" cy="108" r="6"/></g></g></svg>`,
];
const ROLE_SVG = ROLE_ART.map(a => a.replace(/<(path|rect|circle) /g, '<$1 pathLength="1" '));
const roleCss = `<style>.roles{align-items:stretch}.role{position:relative;overflow:hidden;min-height:0;padding:34px 34px 36px;display:flex;flex-direction:column;justify-content:flex-start;box-shadow:0 16px 32px -26px rgba(0,31,64,.5)}.role::before,.role::after{display:none}.role .ra{position:static;width:92px;margin-bottom:26px;color:var(--gold-l);opacity:.95}.role .ra svg{display:block;width:100%;height:auto}.role .ra g{stroke-width:4.2}.role h3{margin-top:auto;font-family:QuestaGrandeLight,Newsreader,Georgia,serif;font-weight:400;font-size:clamp(23px,1.8vw,27px);line-height:1.2;letter-spacing:-.01em;color:#fff}.role p{margin-top:12px;font-family:Manrope,sans-serif;font-size:16px;line-height:1.65;letter-spacing:0;color:#C3CEDB}@media (max-width:1100px){.role{padding:30px 28px 32px}}.role{transition:transform .45s cubic-bezier(.2,.7,.2,1),box-shadow .45s,opacity 1.1s ease!important}.role:hover{transform:translateY(-4px)!important;box-shadow:0 24px 40px -26px rgba(0,31,64,.55)}.role:nth-child(2){--d:.15s}.role:nth-child(3){--d:.3s}.role .ra :is(path,rect,circle){stroke-dasharray:1;stroke-dashoffset:1;transition:fill-opacity .8s ease calc(var(--d,0s) + 1.2s)}@keyframes rdraw{to{stroke-dashoffset:0}}.role:not(.in) .ra .fo{fill-opacity:0}.role.in .ra :is(path,rect,circle){animation:rdraw 1.6s cubic-bezier(.4,0,.2,1) calc(var(--d,0s) + .2s) forwards}.role.in .ra .tk{animation-delay:calc(var(--d,0s) + 1.3s);animation-duration:.8s}@keyframes rdrop{from{transform:translate(18px,-40px) rotate(14deg);opacity:0}30%{opacity:1}to{transform:none;opacity:1}}.role:not(.in) .ra .drop,.role:not(.in) .ra .papers{opacity:0}.role.in .ra .drop{animation:rdrop 1s cubic-bezier(.3,1.4,.5,1) calc(var(--d,0s) + 1.4s) both}.role.in .ra .spark{animation-delay:calc(var(--d,0s) + 2.2s);animation-duration:.5s}@keyframes rpap{from{transform:translateY(-10px);opacity:0}to{transform:none;opacity:1}}.role.in .ra .papers{animation:rpap .8s cubic-bezier(.3,1.4,.5,1) calc(var(--d,0s) + 1.5s) both}@media (prefers-reduced-motion:reduce){.role .ra :is(path,rect,circle){stroke-dashoffset:0;animation:none!important}.role .ra .drop,.role .ra .papers{opacity:1!important;animation:none!important}.role:hover{transform:none!important}}</style>`;
const ABOUT = {
  who: 'NovoTime is a fully independent team that manages your financial life with the care and discipline of a well-run business. We act as your personal controller, your big-picture integrator, and your advisor coordinator, so you have greater clarity and peace of mind. Our only product is the work we do for you every day.',
  story: [
    'For years, a dear friend told me his advisors were doing right by him. Then one day he came to me and said, “I have lost a lot of money, I no longer actively work, and everyone is shrugging their shoulders and blaming it on lack of information.” It was clear he had lost more than money. He had lost trust and peace of mind.',
    'Each of his advisors had done their own job well, but no one saw the full picture. He didn’t know which questions to ask, what information to share, or, most importantly, how to put the advice into action. Nobody was connecting the dots.',
    'Once we brought the right professionals together, he got back on solid ground. But I couldn’t unsee the problem.',
    'I knew there was a better way because I had lived it. After five years in traditional wealth management, I spent most of my career inside a single-family office, first as Chief Investment Officer and later also as Chief Operating Officer. Every day, I saw what an independent team could do: see the whole picture, anticipate what was coming, and make sure nothing fell through the cracks. It taught me something I still believe: good advice is only as valuable as what happens next.',
    'Too often, that kind of support is reserved for those wealthy and experienced enough to build it themselves. I don’t believe it should be. So I brought together a team that shares that belief, and together we built something different.'],
  roles: [['Your personal controller', 'We keep your books current, oversee cash flow, and bring discipline to your day-to-day finances.'],
    ['Your big-picture integrator', 'We bring your accounts, properties, entities, and obligations into one consolidated view.'],
    ['Your advisor coordinator', 'We connect your advisors, organize the information they need, and follow through on agreed next steps.']],
  quotes: ['I couldn’t unsee the problem.', 'Good advice is only as valuable as what happens next.'],
  edu: [['Master of Security Analysis and Portfolio Management', 'Creighton University'], ['Master of Business Administration (MBA)', 'Creighton University'], ['Bachelor of Arts in Finance, Banking, Investment and Portfolio Management', 'University of Nebraska at Omaha']],
  different: ['We deliberately chose not to build another wealth management firm. We wanted our independence to be beyond question. We sell no financial products and earn no commissions, from anyone, on anything.',
    'You gain an advocate in your corner: a team that handles the complexities, brings the right people together, looks ahead, and follows through.'],
  name: ['<em>Novo</em> means new. While you can earn more money, you can never buy back time. NovoTime is about giving you new time, and the freedom to devote it to what matters most to you.',
    'Knowing a team is looking out for your interests is where peace of mind begins.'],
  zeroes: 'We don’t measure you by the zeroes in your net worth. We ask one question: Can our team make a real, consistent, and lasting difference in your life?',
  quote: 'Bring us the problems everyone else doesn’t want to deal with. That’s where we do our best work.',
};
// Diana's LinkedIn profile, shown under her photo once the address is set
const LINKEDIN = 'https://www.linkedin.com/in/diana-v-novoselska-18ba5517/';
// stand in team photo (Unsplash, free license) until NovoTime's photoshoot
const TEAM_PHOTO = 'https://images.unsplash.com/photo-1573167507387-6b4b98cb7c13?w=1800&q=80&auto=format&fit=crop';
const words = (t: string) => E(t).split(/(\s+)/).map(w => /^\s+$/.test(w) ? w : `<span>${w}</span>`).join('');
const aboutHero = `<section class="phead ahero"><canvas id="c" data-v="flow" aria-hidden="true"></canvas><div class="w ahg"><div><p class="aeb">About NovoTime</p><h1>The Purpose Behind <em>NovoTime.</em></h1><p class="sub">We run the day-to-day, bring your advisors together, and make sure nothing falls through the cracks.</p></div></div></section>`;
// the NovoTime mark drawn as a fine gold outline, used large and cropped as the page's graphic device
const MP = ['M355 541 L175 541 Q105 541 105 471 L105 60 L655 570', 'M545 101 L725 101 Q795 101 795 171 L795 580 L255 70'];
const mark = (id: string, cls: string) => `<svg class="bm ${cls}" viewBox="60 60 790 520" aria-hidden="true"><defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#86731E"/><stop offset="1" stop-color="#2C5F94"/></linearGradient>` +
  `<mask id="o${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="900" height="700"><g fill="none" stroke-linejoin="miter" stroke-miterlimit="10">${MP.map(d => `<path d="${d}" stroke="#fff" stroke-width="52"/>`).join('')}${MP.map(d => `<path d="${d}" stroke="#000" stroke-width="48"/>`).join('')}</g></mask>` +
  `<mask id="f${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="900" height="700"><g fill="none" stroke="#fff" stroke-width="52" stroke-linejoin="miter" stroke-miterlimit="10">${MP.map(d => `<path d="${d}"/>`).join('')}</g></mask>` +
  `<clipPath id="c${id}"><rect x="0" y="72" width="900" height="497"/></clipPath></defs><g clip-path="url(#c${id})"><rect x="0" y="0" width="900" height="700" fill="#C9B876" fill-opacity=".07" mask="url(#f${id})"/><rect x="0" y="0" width="900" height="700" fill="url(#g${id})" mask="url(#o${id})"/></g></svg>`;
const story =
  `<div class="rflow"><section class="sa a-who"><div class="w"><h2 class="reveal">Who We Are</h2><div class="sb reveal"><p>${E(ABOUT.who)}</p></div><div class="roles">${ABOUT.roles.map((t, k) => `<div class="role reveal" data-d="${k * 120}"><div class="ra">${ROLE_SVG[k]}</div><h3>${t[0]}</h3><p>${t[1]}</p></div>`).join('')}</div></div></section>` +
  `<section class="sa a-story"><div class="w"><div class="letter reveal"><p class="leb">How NovoTime Began</p><h2>A Note from Our Founder</h2><div class="lg"><div class="lt">` +
  [[0, 3], [3, 5]].map(([a, b], k) => `<p class="lq">${E(ABOUT.quotes[k])}</p>${ABOUT.story.slice(a, b).map(t => `<p>${E(t)}</p>`).join('')}`).join('<div class="ld"><span aria-hidden="true"></span></div>') +
  `<div class="ld ld-end"></div><p class="lclose">${E(ABOUT.quote)}</p><p class="lsign">Diana</p></div>` +
  `<div class="lp"><div class="dph"><div class="fdp-in"><img src="assets/nt-mark.svg" alt=""><span>Photo of Diana</span></div></div>` +
  `<div class="lsig"><p class="nm">Diana V. Novoselska` + (LINKEDIN ? `<a class="lin" href="${LINKEDIN}" target="_blank" rel="noopener" aria-label="Diana on LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.270 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg></a>` : '') + `</p><p class="rl">Founder, NovoTime</p></div>` +
  `<details class="edu"><summary>Education</summary><ul>${ABOUT.edu.map(([a, b]) => `<li><b>${E(a)}</b><span>${E(b)}</span></li>`).join('')}</ul></details></div></div></div></div></section>` +
  // 12/2: Independent by Design and What Our Name Means side by side on navy, team photo below
  `</div><section class="sa a-pair"><div class="w"><div class="pair"><div class="pc reveal"><h2>Independent by <em>Design</em></h2><div class="sb">${ABOUT.different.map(t => `<p>${E(t)}</p>`).join('')}</div></div>` +
  `<div class="pc reveal" data-d="120"><h2>What Our Name <em>Means</em></h2><div class="sb">${ABOUT.name.map(t => `<p>${t}</p>`).join('')}</div></div></div>` +
  `<div class="tph tph2 reveal"><img class="tphoto" src="${TEAM_PHOTO}" alt="A team meeting around a conference table" loading="lazy"></div></div></section>`;
const vals = VALUES.map((v: any) => `<div class="v reveal"><h3>${v.title}</h3><p>${E(v.lines[0])} ${E(v.lines[1])}</p></div>`).join('');
const closing = `<section class="sa a-close"><div class="w"><p class="zr reveal">${E(ABOUT.zeroes)}</p></div></section>`;
const aboutFx = `<script>(function(){const q=document.querySelectorAll('.close .q span');if(matchMedia('(prefers-reduced-motion: reduce)').matches){q.forEach(s=>s.classList.add('on'));return}
let t=0;function u(){t=0;const vh=innerHeight;if(q.length){const r=q[0].parentNode.getBoundingClientRect(),p=Math.max(0,Math.min(1,(vh*.85-r.top)/(vh*.5)));const n=Math.round(p*q.length);q.forEach((s,i)=>s.classList.toggle('on',i<n))}}
addEventListener('scroll',()=>{if(!t)t=requestAnimationFrame(u)},{passive:true});u()})()</script>`;
const ribbon = '';
write('about.html', page('About', 'a', aboutHero + story +
  `<section class="vals"><div class="w"><h2 class="reveal">What <em>Guides Us</em></h2><div class="vlist">${vals}</div></div></section>` + closing + cta('', 'A team fully on your side starts here') + aboutFx + ribbon + roleCss,
  '', 'NovoTime is an independent team in Omaha that runs the day-to-day of your financial life and brings your advisors together.'));
write('founder.html', '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=about.html"><link rel="canonical" href="about.html"><title>About | NovoTime</title></head><body><a href="about.html">About NovoTime</a></body></html>\n');

// contact
const cform = `<section class="reach"><div class="w"><div class="rgrid2">
<div class="direct reveal"><h2>Reach Us Directly</h2>
<div class="dl"><span>Phone</span><a href="tel:+14022398086">402-239-8086</a></div>
<div class="dl"><span>Email</span><a href="mailto:contact@novo-time.com">contact@novo-time.com</a></div>
<div class="dl"><span>Office</span><p>9375 Burt St., Suite 202<br>Omaha, NE 68114</p></div></div>
<form class="cf reveal" onsubmit="event.preventDefault();const f=this.elements,b=['Name: '+f.name.value,'Email: '+f.email.value,'Phone: '+f.phone.value,'',f.message.value].join('\\n');location.href='mailto:contact@novo-time.com?subject='+encodeURIComponent('Website inquiry from '+(f.name.value||'a visitor'))+'&body='+encodeURIComponent(b)"><h2>Send a Message</h2>
<div class="two"><label>Name<input class="f" name="name" autocomplete="name" required></label><label>Email<input class="f" type="email" name="email" autocomplete="email" required></label></div>
<label>Phone<input class="f" type="tel" name="phone" autocomplete="tel"></label>
<label>How can we help?<textarea class="f" name="message" rows="4"></textarea></label>
<button type="submit" class="btn">Send message</button></form>
</div></div></section>`;
const map = `<section class="map"><iframe title="NovoTime office on Burt St. in Omaha" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=9375+Burt+St+Suite+202,+Omaha,+NE+68114&z=15&output=embed"></iframe></section>`;
write('contact.html', page('Contact Us', 'c', phead('Let&rsquo;s start <em>a conversation.</em>', false, '', 'short') + cform + map +
  `<section class="faqs alt"><div class="w"><h2 class="reveal">Common Questions</h2><div class="qas">${faq(FAQ)}</div></div></section>`,
  '', 'Start a conversation with NovoTime in Omaha.'));

// homepage: About link, subpage styles, and a link from each service panel to its page
let idx = wording(read('index.html')).replaceAll('href="founder.html"', 'href="about.html"')
  .replace('<h1>Your financial life,<br><em>brought together.</em></h1>', '<h1>Your financial life,<br><em>brought together</em><br>by one team, fully on your side.</h1>')
  .replace('One team with nothing to sell, so you have more time and peace of mind for what matters to you.', 'So you have more time and peace of mind for what matters most.')
  .replace('Let&rsquo;s make room<br>for', 'Let&rsquo;s make time<br>for').replace('<a class="btn reveal" href="contact.html">Contact us</a></div></section>', '<a class="btn reveal" href="contact.html">Start a conversation</a></div></section>')
  .replace('</title>', '</title><meta name="description" content="NovoTime is an independent family office in Omaha. One team that handles the financial administration, tax coordination and paperwork behind your family, with nothing to sell.">' + og('NovoTime | Independent by design. Personal by nature.', 'NovoTime is an independent family office in Omaha. One team that handles the financial administration, tax coordination and paperwork behind your family, with nothing to sell.'))
  .replace('<link rel="stylesheet" href="assets/site.css">', '<link rel="stylesheet" href="assets/site.css"><link rel="stylesheet" href="assets/pages.css"><link rel="stylesheet" href="assets/n30.css"><style>.squares{max-width:none;column-gap:120px}</style>')
  .replace('family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;1,6..96,400&family=Manrope', 'family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;1,6..96,400&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Manrope')
  .replace('True wealth is rarely defined by the numbers on a statement.', 'What matters most never shows up on a statement.')
  .replace('It is reflected in the time you reclaim, the peace of mind you gain, the legacy you build, and the freedom to direct your attention to what matters most. That is what NovoTime is built to protect.', 'It shows up in the time you get back, the peace of mind you gain, and the freedom to focus on what matters to you. That is what NovoTime is built to protect.');
SV.forEach(s => { idx = idx.replace(new RegExp(`(<span class="t">${s.name}</span><span class="g">)[^<]*(</span>)`), `$1${s.tag}$2`); });
// 12/1: every service starts closed; one click shows a one line blurb, a second click opens that service on the services page
SV.forEach((s, k) => {
  const a = `<div class="pane${k === 0 ? ' on' : ''}" id="sp${k}" role="tabpanel">`;
  const j = idx.indexOf(a); const u = idx.indexOf('<ul>', j); const e = idx.indexOf('</ul>', j) + 5;
  idx = idx.slice(0, j) + `<div class="pane" id="sp${k}" role="tabpanel">` + idx.slice(j + a.length, u) + `<p class="pb">${s.short}</p><a class="link light more" href="services.html#${s.slug}">View ${s.name}</a>` + idx.slice(e);
  idx = idx.replace(new RegExp(`<button type="button" class="pick( on)?" role="tab" aria-selected="(true|false)" aria-controls="sp${k}" data-i="${k}">`), `<button type="button" class="pick" role="tab" aria-selected="false" aria-controls="sp${k}" data-i="${k}" data-href="services.html#${s.slug}">`);
});
idx = idx.replace(/<script>\(function\(\)\{var w=document\.querySelector\("\.svcpick"\)[\s\S]*?<\/script>/, '<script>(function(){var w=document.querySelector(".svcpick"),pn=document.querySelector(".svcpanel");if(!w)return;var bs=[].slice.call(w.querySelectorAll(".pick")),ps=[].slice.call(pn.querySelectorAll(".pane")),mq=matchMedia("(max-width:760px)"),cur=-1;function place(b){if(mq.matches&&b){b.after(pn)}else if(pn.previousElementSibling!==w){w.after(pn)}}function go(i){cur=i;bs.forEach(function(b,k){b.classList.toggle("on",k==i);b.setAttribute("aria-selected",k==i)});ps.forEach(function(p,k){p.classList.toggle("on",k==i)});pn.hidden=i<0;place(bs[i])}bs.forEach(function(b,i){b.addEventListener("click",function(){if(cur===i){location.href=b.getAttribute("data-href")}else{go(i)}})});mq.addEventListener("change",function(){go(cur)});go(-1)})();</script>')
  .replace('<link rel="stylesheet" href="assets/n30.css">', '<link rel="stylesheet" href="assets/n30.css"><link rel="stylesheet" href="assets/n1201.css">');
// 12/2: services heading with View all services on the right and an intro line; How We Work With You copy from Diana
idx = idx.replace('<h2 class="reveal">Our Services</h2><a class="link reveal" href="services.html">View all services &rarr;</a>', '<div class="svh reveal"><h2>Our Services</h2><a class="link" href="services.html">View all services &rarr;</a></div><p class="svi reveal">We begin with the services that matter most to you and adapt as your needs change.</p>');
const WORK = [['One flat monthly fee', 'Your fee is agreed up front, based on the services you choose and their complexity. It stays the same unless the scope of our work changes. There are no long-term contracts.'],
  ['Only what you need', 'There is no all-or-nothing package. You choose the support most valuable to you, and we adapt as your needs change.'],
  ['Nothing to sell', 'We earn no commissions or third-party incentives. Our only compensation is the flat monthly fee you pay us, and our only product is the work we do for you every day.'],
  ['Every dollar watched', 'We watch every dollar as if it were our own, continually looking for opportunities to reduce unnecessary costs and identify savings for you. That same care guides the way we price our work.']];
idx = idx.replace(/<section class="engage">[\s\S]*?<\/section>/, `<section class="engage"><div class="w"><h2 class="reveal">How We Work With You</h2><div class="squares">${WORK.map(([t, d], k) => `<div class="sq reveal" data-d="${(k % 2) * 110}"><h3>${t}</h3><p>${d}</p></div>`).join('')}</div></div></section>`)
  .replace('<link rel="stylesheet" href="assets/n1201.css">', '<link rel="stylesheet" href="assets/n1201.css"><link rel="stylesheet" href="assets/n1202.css"><link rel="stylesheet" href="assets/n1203.css">');
const DOTS = `<section class="dots"><div class="w"><h2 class="reveal">Every Dot, <em>Connected.</em></h2><div class="stage"></div><p class="after reveal">Your CPA, attorney, insurance agent, banker, and investment advisor each do their own job well. NovoTime handles the daily work of your finances and connects every one of them around you, so nothing falls through the cracks.</p></div></section>`;
writeFileSync(`${OUT}/assets/dots.js`, readFileSync(`${OUT}/assets/dots.js`, 'utf8').replace("['CPA',", "['CPAs',"));
idx = idx.replace('<section class="approach">', DOTS + '<section class="approach">').replace('</body>', '<script src="assets/dots.js"></script></body>');
write('index.html', idx);
console.log('built', SV.length, 'service pages');
