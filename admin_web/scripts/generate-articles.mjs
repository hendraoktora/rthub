import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const SITE_URL = 'https://www.rthub.id';
const articlesPath = path.join(rootDir, 'content', 'articles.json');
const publicDir = path.join(rootDir, 'public');
const artikelDir = path.join(publicDir, 'artikel');

const articles = JSON.parse(fs.readFileSync(articlesPath, 'utf8'));

if (!fs.existsSync(artikelDir)) {
  fs.mkdirSync(artikelDir, { recursive: true });
}

// 1. Copy articles.json for dynamic client-side search/filtering & landing page feed
fs.writeFileSync(
  path.join(artikelDir, 'articles.json'),
  JSON.stringify(articles, null, 2),
  'utf8'
);

const esc = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const formatDateId = (iso) => {
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${months[m - 1]} ${y}`;
};

const sharedStyles = `
  :root {
    --bg: #f7f8f2;
    --panel: #ffffff;
    --blue: #2261e8;
    --mint: #32664c;
    --text: #263a32;
    --muted: #5d6d64;
    --line: #dce1d7;
    --heading: 'Space Grotesk', sans-serif;
    --body: 'Plus Jakarta Sans', sans-serif;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: var(--body);
    background: var(--bg);
    color: var(--text);
    line-height: 1.75;
    -webkit-font-smoothing: antialiased;
  }
  a { color: inherit; text-decoration: none; }
  .container { width: min(1040px, calc(100% - 40px)); margin: 0 auto; }
  .nav {
    position: sticky; top: 0; z-index: 100;
    background: rgba(247, 248, 242, 0.92);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--line);
  }
  .nav-inner {
    height: 74px; display: flex; align-items: center; justify-content: space-between; gap: 20px;
  }
  .logo { display: inline-flex; align-items: center; gap: 10px; font-family: var(--heading); font-weight: 700; font-size: 22px; letter-spacing: -0.8px; }
  .logo img { height: 34px; width: auto; }
  .nav-links { display: flex; align-items: center; gap: 22px; font-size: 13px; font-weight: 600; color: var(--muted); }
  .nav-links a:hover, .nav-links a.active { color: var(--blue); }
  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    padding: 10px 20px; border-radius: 50px; font-size: 13px; font-weight: 700;
    transition: transform .2s, background .2s, box-shadow .2s;
  }
  .btn-primary { background: var(--blue); color: #fff; }
  .btn-primary:hover { background: #164fc9; transform: translateY(-1px); }
  .btn-outline { background: #fff; border: 1px solid var(--line); color: var(--text); }
  .btn-outline:hover { border-color: var(--blue); color: var(--blue); }
  .breadcrumb { display: flex; flex-wrap: wrap; gap: 8px; font-size: 12px; color: var(--muted); margin: 28px 0 18px; }
  .breadcrumb a:hover { color: var(--blue); text-decoration: underline; }
  .badge {
    display: inline-block; padding: 5px 12px; border-radius: 20px;
    font-size: 11px; font-weight: 700; letter-spacing: 0.4px;
    background: #e7f0ff; color: var(--blue);
  }
  footer {
    margin-top: 72px; border-top: 1px solid var(--line); background: #fff; padding: 36px 0;
    font-size: 13px; color: var(--muted);
  }
  .footer-inner { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; }
  .footer-links { display: flex; flex-wrap: wrap; gap: 18px; }
  .footer-links a:hover { color: var(--blue); text-decoration: underline; }
  .wa-float {
    position: fixed; bottom: 22px; right: 22px; z-index: 999;
    display: inline-flex; align-items: center; gap: 8px;
    background: #25d366; color: #fff; font-size: 12px; font-weight: 700;
    padding: 12px 18px; border-radius: 50px;
    box-shadow: 0 8px 24px rgba(37, 211, 102, 0.35);
  }
  .wa-float:hover { transform: translateY(-2px); }
  @media (max-width: 720px) {
    .nav-links .hide-sm { display: none; }
    .wa-float span { display: none; }
    .wa-float { padding: 12px; border-radius: 50%; }
  }
`;

const sharedHeader = (active = 'artikel') => `
  <header class="nav">
    <div class="container nav-inner">
      <a class="logo" href="/" aria-label="RT Hub Beranda">
        <img src="/rthub_logo.png" alt="RT Hub Indonesia" onerror="this.style.display='none'" />
      </a>
      <nav class="nav-links" aria-label="Navigasi utama">
        <a href="/" class="hide-sm">Beranda</a>
        <a href="/#fitur" class="hide-sm">Fitur</a>
        <a href="/#harga" class="hide-sm">Paket &amp; Biaya</a>
        <a href="/artikel" class="${active === 'artikel' ? 'active' : ''}">Panduan &amp; Artikel</a>
        <a href="/portal" class="btn btn-primary">Portal Pengurus ↗</a>
      </nav>
    </div>
  </header>
`;

const sharedFooter = `
  <footer>
    <div class="container footer-inner">
      <div>© 2026 <strong>RT Hub Indonesia</strong> — Platform Pengelolaan RT &amp; Laporan Kas Transparan.</div>
      <div class="footer-links">
        <a href="/">Beranda</a>
        <a href="/artikel">Panduan RT</a>
        <a href="/portal">Portal Pengurus</a>
        <a href="/rthub-latest.apk" download="RtHub-release.apk">Unduh APK</a>
        <a href="/privacy-policy.html">Kebijakan Privasi</a>
        <a href="/terms.html">Syarat &amp; Ketentuan</a>
      </div>
    </div>
  </footer>
  <a class="wa-float" href="https://wa.me/6285155163110?text=Halo%20tim%20RT%20Hub%2C%20saya%20membaca%20panduan%20di%20rthub.id%20dan%20ingin%20konsultasi." target="_blank" rel="noopener noreferrer" aria-label="Chat WhatsApp RT Hub">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.44 0-2.85-.38-4.09-1.11l-.29-.17-3.11.82.83-3.03-.19-.31a8.204 8.204 0 0 1-1.26-4.44c0-4.54 3.7-8.24 8.24-8.24m4.52 11.66c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.07-.25-.12-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43s-.56-1.34-.76-1.84c-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.54c.12.17 1.73 2.64 4.19 3.7 2.46 1.07 2.46.71 2.9.67.44-.04 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.06-.11-.22-.17-.47-.29"/></svg>
    <span>Tanya via WhatsApp</span>
  </a>
`;

// 2. Generate individual article pages: public/artikel/<slug>/index.html
for (const article of articles) {
  const slugDir = path.join(artikelDir, article.slug);
  if (!fs.existsSync(slugDir)) fs.mkdirSync(slugDir, { recursive: true });

  const articleUrl = `${SITE_URL}/artikel/${article.slug}`;
  const articleImageUrl = article.image ? `${SITE_URL}${article.image}` : `${SITE_URL}/rthub_logo.png`;
  const related = articles.filter((a) => a.slug !== article.slug).slice(0, 3);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: article.title,
        description: article.description,
        image: articleImageUrl,
        inLanguage: 'id-ID',
        datePublished: article.publishedAt,
        dateModified: article.updatedAt,
        mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl },
        author: { '@type': 'Organization', name: article.author, url: SITE_URL },
        publisher: {
          '@type': 'Organization',
          name: 'RT Hub Indonesia',
          url: SITE_URL,
          logo: { '@type': 'ImageObject', url: `${SITE_URL}/rthub_logo.png` }
        },
        keywords: article.keywords
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Panduan & Artikel', item: `${SITE_URL}/artikel` },
          { '@type': 'ListItem', position: 3, name: article.title, item: articleUrl }
        ]
      },
      {
        '@type': 'FAQPage',
        mainEntity: article.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a }
        }))
      }
    ]
  };

  const sectionsHtml = article.sections
    .map((sec) => {
      const pHtml = (sec.paragraphs || []).map((p) => `<p>${p}</p>`).join('\n');
      const bHtml = sec.bullets
        ? `<ul>${sec.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`
        : '';
      const tHtml = sec.table
        ? `<div class="table-wrap"><table><thead><tr>${sec.table.headers
            .map((h) => `<th>${esc(h)}</th>`)
            .join('')}</tr></thead><tbody>${sec.table.rows
            .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`)
            .join('')}</tbody></table></div>`
        : '';
      return `<section class="article-section"><h2>${esc(sec.heading)}</h2>${pHtml}${bHtml}${tHtml}</section>`;
    })
    .join('\n');

  const faqsHtml = article.faqs
    .map(
      (f) => `
      <details class="faq-item" open>
        <summary>${esc(f.q)}</summary>
        <p>${esc(f.a)}</p>
      </details>`
    )
    .join('\n');

  const relatedHtml = related
    .map(
      (r) => `
      <a class="rel-card" href="/artikel/${r.slug}">
        <span class="badge">${esc(r.category)}</span>
        <h3>${esc(r.title)}</h3>
        <p>${esc(r.excerpt)}</p>
      </a>`
    )
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(article.metaTitle || article.title)}</title>
  <meta name="description" content="${esc(article.description)}" />
  <meta name="keywords" content="${esc(article.keywords)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="${articleUrl}" />

  <meta property="og:type" content="article" />
  <meta property="og:locale" content="id_ID" />
  <meta property="og:site_name" content="RT Hub Indonesia" />
  <meta property="og:title" content="${esc(article.metaTitle || article.title)}" />
  <meta property="og:description" content="${esc(article.description)}" />
  <meta property="og:url" content="${articleUrl}" />
  <meta property="og:image" content="${articleImageUrl}" />
  <meta property="article:published_time" content="${article.publishedAt}" />
  <meta property="article:modified_time" content="${article.updatedAt}" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(article.metaTitle || article.title)}" />
  <meta name="twitter:description" content="${esc(article.description)}" />
  <meta name="twitter:image" content="${articleImageUrl}" />

  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <link rel="icon" type="image/png" href="/rthub_icon.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet" />
  <style>
    ${sharedStyles}
    .article-wrap { max-width: 780px; margin: 0 auto; }
    .article-head h1 {
      font-family: var(--heading); font-size: clamp(30px, 4.4vw, 44px);
      line-height: 1.15; letter-spacing: -1px; margin: 14px 0 16px; color: #162620;
    }
    .meta-row { display: flex; flex-wrap: wrap; gap: 14px; font-size: 13px; color: var(--muted); margin-bottom: 24px; }
    .quick-answer {
      background: #edf5ef; border-left: 4px solid var(--mint); border-radius: 14px;
      padding: 20px 22px; margin: 24px 0 32px;
    }
    .quick-answer .qa-label {
      font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.9px;
      color: var(--mint); margin-bottom: 6px;
    }
    .quick-answer p { font-size: 15px; color: #1e332a; font-weight: 500; }
    .article-body {
      background: var(--panel); border: 1px solid var(--line); border-radius: 22px;
      padding: clamp(22px, 4vw, 40px);
    }
    .article-section { margin-bottom: 30px; }
    .article-section:last-child { margin-bottom: 0; }
    .article-section h2 {
      font-family: var(--heading); font-size: 24px; letter-spacing: -0.5px;
      color: #162620; margin-bottom: 12px;
    }
    .article-section p { font-size: 15px; color: #33463d; margin-bottom: 14px; }
    .article-section ul { padding-left: 20px; margin-bottom: 14px; }
    .article-section li { font-size: 15px; color: #33463d; margin-bottom: 9px; }
    .table-wrap { overflow-x: auto; margin: 18px 0; border-radius: 14px; border: 1px solid var(--line); }
    table { width: 100%; border-collapse: collapse; font-size: 14px; background: #fff; }
    th, td { padding: 12px 14px; text-align: left; border-bottom: 1px solid #ebefe6; }
    th { background: #f3f6ee; font-weight: 700; color: #1e332a; }
    tr:last-child td { border-bottom: none; }
    .cta-box {
      margin: 36px 0; background: linear-gradient(135deg, #162620 0%, #234739 100%);
      color: #fff; border-radius: 22px; padding: 32px; display: flex;
      flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 20px;
    }
    .cta-box h3 { font-family: var(--heading); font-size: 24px; margin-bottom: 6px; }
    .cta-box p { font-size: 14px; color: #cbd8d0; max-width: 470px; }
    .cta-actions { display: flex; flex-wrap: wrap; gap: 10px; }
    .faq-box { margin-top: 36px; }
    .faq-box h2 { font-family: var(--heading); font-size: 24px; margin-bottom: 16px; }
    .faq-item {
      background: #fff; border: 1px solid var(--line); border-radius: 14px;
      padding: 16px 20px; margin-bottom: 12px;
    }
    .faq-item summary { font-weight: 700; font-size: 15px; cursor: pointer; color: #162620; }
    .faq-item p { margin-top: 10px; font-size: 14px; color: var(--muted); }
    .related-section { margin-top: 48px; }
    .related-section h2 { font-family: var(--heading); font-size: 24px; margin-bottom: 18px; }
    .rel-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 16px; }
    .rel-card {
      background: #fff; border: 1px solid var(--line); border-radius: 18px; padding: 20px;
      display: flex; flex-direction: column; gap: 10px; transition: border-color .2s, transform .2s;
    }
    .rel-card:hover { border-color: var(--blue); transform: translateY(-2px); }
    .rel-card h3 { font-size: 16px; line-height: 1.35; color: #162620; }
    .rel-card p { font-size: 13px; color: var(--muted); }
  </style>
</head>
<body>
  ${sharedHeader('artikel')}
  <main class="container article-wrap">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/">Beranda</a><span>/</span>
      <a href="/artikel">Panduan &amp; Artikel</a><span>/</span>
      <span>${esc(article.category)}</span>
    </nav>

    <article>
      <header class="article-head">
        <span class="badge">${esc(article.category)}</span>
        <h1>${esc(article.title)}</h1>
        <div class="meta-row">
          <span>✍️ ${esc(article.author)}</span>
          <span>📅 Diperbarui ${formatDateId(article.updatedAt)}</span>
          <span>⏱️ ${esc(article.readTime)}</span>
        </div>
      </header>

      <div class="quick-answer" role="region" aria-label="Ringkasan Cepat">
        <div class="qa-label">📌 Ringkasan Cepat (Inti Jawaban)</div>
        <p>${esc(article.quickAnswer)}</p>
      </div>
      ${
        article.image
          ? `<figure style="margin:0 0 28px;background:#fff;border:1px solid var(--line);border-radius:18px;overflow:hidden;"><img src="${esc(
              article.image
            )}" alt="${esc(
              article.imageAlt || article.title
            )}" style="width:100%;height:auto;display:block;" loading="eager" /><figcaption style="padding:10px 16px;font-size:12px;color:var(--muted);border-top:1px solid #eef1ea;">${esc(
              article.imageAlt || article.title
            )}</figcaption></figure>`
          : ''
      }

      <div class="article-body">
        ${sectionsHtml}
      </div>

      <div class="cta-box">
        <div>
          <h3>Ingin Laporan Kas &amp; LPJ RT Beres Otomatis?</h3>
          <p>Coba RT Hub gratis di bulan pertama. Buku kas transparan, iuran QRIS 100% langsung masuk rekening RT, dan ekspor LPJ Excel/PDF 1 klik.</p>
        </div>
        <div class="cta-actions">
          <a href="/portal" class="btn btn-primary">Coba Gratis Bulan Ke-1 ↗</a>
          <a href="/rthub-latest.apk" download="RtHub-release.apk" class="btn btn-outline">Unduh APK Android</a>
        </div>
      </div>

      <section class="faq-box" aria-label="Pertanyaan yang Sering Diajukan">
        <h2>Pertanyaan yang Sering Diajukan (FAQ)</h2>
        ${faqsHtml}
      </section>
    </article>

    <section class="related-section">
      <h2>Panduan Pengurus RT Lainnya</h2>
      <div class="rel-grid">
        ${relatedHtml}
      </div>
    </section>
  </main>
  ${sharedFooter}
</body>
</html>
`;

  fs.writeFileSync(path.join(slugDir, 'index.html'), html, 'utf8');
}

// 3. Generate Dynamic Articles Hub: public/artikel/index.html
const categories = ['Semua', ...new Set(articles.map((a) => a.category))];
const hubJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      name: 'Panduan & Artikel Pengelolaan RT & Laporan Kas | RT Hub Indonesia',
      description: 'Kumpulan panduan praktis, contoh LPJ akhir tahun bendahara RT, template laporan kas 1 halaman, dan tips transparansi keuangan RT modern.',
      url: `${SITE_URL}/artikel`,
      inLanguage: 'id-ID'
    },
    {
      '@type': 'ItemList',
      itemListElement: articles.map((a, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${SITE_URL}/artikel/${a.slug}`,
        name: a.title
      }))
    }
  ]
};

const initialCardsHtml = articles
  .map(
    (a) => `
    <a class="art-card" href="/artikel/${a.slug}" data-cat="${esc(a.category)}" data-search="${esc(
      `${a.title} ${a.excerpt} ${a.keywords} ${a.category}`.toLowerCase()
    )}">
      <div class="art-top">
        <span class="badge">${esc(a.category)}</span>
        <span class="art-date">${formatDateId(a.updatedAt)}</span>
      </div>
      <h2>${esc(a.title)}</h2>
      <p>${esc(a.excerpt)}</p>
      <div class="art-foot">
        <span>⏱️ ${esc(a.readTime)}</span>
        <span class="read-more">Baca Panduan →</span>
      </div>
    </a>`
  )
  .join('\n');

const hubHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Panduan &amp; Artikel Laporan Kas RT, LPJ Bendahara &amp; Tata Kelola RT | RT Hub</title>
  <meta name="description" content="Kumpulan panduan lengkap untuk Ketua RT dan Bendahara: contoh LPJ akhir tahun RT, format laporan kas 1 halaman, serah terima bendahara, dan perbandingan Excel vs aplikasi kas RT." />
  <meta name="keywords" content="panduan bendahara RT, contoh laporan kas RT, LPJ akhir tahun RT, artikel pengelolaan RT, RT Hub Indonesia" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="${SITE_URL}/artikel" />

  <meta property="og:type" content="website" />
  <meta property="og:title" content="Panduan &amp; Artikel Pengelolaan RT &amp; Laporan Kas | RT Hub" />
  <meta property="og:description" content="Tips praktis, template laporan kas RT 1 halaman, contoh LPJ akhir tahun, dan panduan transparansi pengurus RT modern." />
  <meta property="og:url" content="${SITE_URL}/artikel" />

  <script type="application/ld+json">${JSON.stringify(hubJsonLd)}</script>
  <link rel="icon" type="image/png" href="/rthub_icon.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet" />
  <style>
    ${sharedStyles}
    .hub-hero { padding: 48px 0 28px; }
    .hub-hero h1 {
      font-family: var(--heading); font-size: clamp(32px, 5vw, 52px);
      line-height: 1.1; letter-spacing: -1.4px; margin: 14px 0 14px; color: #162620;
    }
    .hub-hero p { font-size: 16px; color: var(--muted); max-width: 660px; }
    .controls {
      display: flex; flex-wrap: wrap; gap: 14px; align-items: center; justify-content: space-between;
      margin: 24px 0 30px;
    }
    .search-input {
      flex: 1; min-width: 240px; max-width: 380px;
      padding: 12px 18px; border-radius: 50px; border: 1px solid var(--line);
      background: #fff; font: inherit; font-size: 14px; outline: none;
    }
    .search-input:focus { border-color: var(--blue); box-shadow: 0 0 0 3px rgba(34,97,232,0.12); }
    .cat-pills { display: flex; flex-wrap: wrap; gap: 8px; }
    .cat-btn {
      padding: 8px 16px; border-radius: 50px; border: 1px solid var(--line);
      background: #fff; font: inherit; font-size: 12px; font-weight: 700; color: var(--muted); cursor: pointer;
    }
    .cat-btn.active, .cat-btn:hover { background: var(--blue); border-color: var(--blue); color: #fff; }
    .art-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
    .art-card {
      background: #fff; border: 1px solid var(--line); border-radius: 20px; padding: 24px;
      display: flex; flex-direction: column; gap: 12px; transition: transform .2s, border-color .2s, box-shadow .2s;
    }
    .art-card:hover { transform: translateY(-3px); border-color: var(--blue); box-shadow: 0 12px 30px rgba(34,97,232,0.08); }
    .art-top { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
    .art-date { font-size: 11px; color: var(--muted); font-weight: 600; }
    .art-card h2 { font-family: var(--heading); font-size: 20px; line-height: 1.3; color: #162620; }
    .art-card p { font-size: 14px; color: var(--muted); flex: 1; }
    .art-foot { display: flex; justify-content: space-between; align-items: center; padding-top: 12px; border-top: 1px solid #eef1ea; font-size: 12px; color: var(--muted); }
    .read-more { color: var(--blue); font-weight: 700; }
    .empty-state { display: none; text-align: center; padding: 48px 20px; color: var(--muted); }
  </style>
</head>
<body>
  ${sharedHeader('artikel')}
  <main class="container">
    <section class="hub-hero">
      <span class="badge">📚 PUSAT PANDUAN PENGURUS RT &amp; RW</span>
      <h1>Panduan Laporan Kas RT, LPJ &amp; Tata Kelola Digital</h1>
      <p>Artikel praktis, contoh format laporan keuangan 1 halaman, dan tips transparansi kas untuk Ketua RT, Bendahara, dan Sekretaris di seluruh Indonesia.</p>
    </section>

    <div class="controls">
      <input type="search" id="article-search" class="search-input" placeholder="Cari panduan (misal: LPJ, Excel, QRIS, serah terima)..." aria-label="Cari artikel" />
      <div class="cat-pills" id="cat-pills">
        ${categories
          .map(
            (c, i) =>
              `<button type="button" class="cat-btn ${i === 0 ? 'active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`
          )
          .join('')}
      </div>
    </div>

    <div class="art-grid" id="articles-grid">
      ${initialCardsHtml}
    </div>
    <div class="empty-state" id="empty-state">Tidak ada artikel yang cocok dengan pencarian Anda.</div>
  </main>
  ${sharedFooter}
  <script>
    (function () {
      const searchInput = document.getElementById('article-search');
      const pills = document.querySelectorAll('.cat-btn');
      const cards = document.querySelectorAll('.art-card');
      const empty = document.getElementById('empty-state');
      let currentCat = 'Semua';

      function filterArticles() {
        const q = (searchInput.value || '').trim().toLowerCase();
        let visible = 0;
        cards.forEach((card) => {
          const catMatch = currentCat === 'Semua' || card.dataset.cat === currentCat;
          const textMatch = !q || (card.dataset.search || '').includes(q);
          const show = catMatch && textMatch;
          card.style.display = show ? 'flex' : 'none';
          if (show) visible++;
        });
        empty.style.display = visible === 0 ? 'block' : 'none';
      }

      searchInput.addEventListener('input', filterArticles);
      pills.forEach((btn) => {
        btn.addEventListener('click', () => {
          pills.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          currentCat = btn.dataset.cat;
          filterArticles();
        });
      });
    })();
  </script>
</body>
</html>
`;

fs.writeFileSync(path.join(artikelDir, 'index.html'), hubHtml, 'utf8');

// 4. Generate sitemap.xml automatically (SEO)
const today = new Date().toISOString().slice(0, 10);
const sitemapEntries = [
  { loc: `${SITE_URL}/`, lastmod: today, changefreq: 'weekly', priority: '1.0' },
  { loc: `${SITE_URL}/artikel`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
  ...articles.map((a) => ({
    loc: `${SITE_URL}/artikel/${a.slug}`,
    lastmod: a.updatedAt,
    changefreq: 'monthly',
    priority: '0.85'
  })),
  { loc: `${SITE_URL}/privacy-policy.html`, lastmod: '2026-10-24', changefreq: 'monthly', priority: '0.5' },
  { loc: `${SITE_URL}/terms.html`, lastmod: '2026-10-24', changefreq: 'monthly', priority: '0.5' }
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');

// 5. Generate llms.txt (GEO / AIO standard for ChatGPT, Perplexity, Claude, Gemini, Muse AI)
const llmsTxt = `# RT Hub Indonesia (rthub.id)

> Platform ekosistem digital terpadu untuk pengelolaan RT & RW di Indonesia: buku kas transparan, penagihan iuran warga via QRIS tanpa potongan, laporan LPJ otomatis, surat pengantar digital berbarcode, lapak UMKM tetangga, jadwal ronda, CCTV lingkungan, dan tombol darurat Panic SOS.

## Ringkasan Produk
- Nama Produk: RT Hub Indonesia (RtHub)
- Website Resmi: ${SITE_URL}
- Portal Pengurus & Dashboard: ${SITE_URL}/portal
- Aplikasi Android (APK Resmi): ${SITE_URL}/rthub-latest.apk
- Pusat Panduan & Artikel: ${SITE_URL}/artikel
- Kontak WhatsApp Resmi: +62 851-5516-3110
- Email Dukungan: support@rthub.id
- Media Sosial: Instagram @rthub.id, Threads @rthub.id
- Lokasi Operasional: Bekasi Barat, Jawa Barat, Indonesia

## Paket & Biaya Transparan
- **Paket RT Basic (Bulan Pertama):** Rp 0 (Gratis dan aktif penuh selama 30 hari pertama pendaftaran). Cocok untuk uji coba pencatatan kas, data warga/KK, tagihan iuran QRIS, lapak UMKM, ronda, CCTV, dan Panic SOS.
- **Paket RT Pro:** Rp 99.000 / bulan per lingkungan RT (sekitar Rp 3.300/hari untuk seluruh warga 1 RT). Mencakup seluruh fitur Basic ditambah pelayanan surat pengantar digital berbarcode, resi pembayaran tunai digital, dan ekspor laporan buku kas / LPJ ke Excel & PDF.
- **Paket Kelurahan & RW Mandiri:** Harga kustom sesuai jumlah RT/RW dengan dashboard monitoring agregat multi-RT.
- **Kebijakan Uang Kas RT:** Uang kas pokok RT 100% utuh langsung masuk ke rekening bank atau QRIS resmi milik bendahara RT masing-masing tanpa potongan dari RT Hub.

## Fitur Utama
1. **Buku Kas & Laporan LPJ Otomatis:** Mencatat pemasukan iuran & pengeluaran operasional secara realtime, tampil transparan ke warga, dan siap diekspor ke Excel/PDF untuk rapat warga atau LPJ akhir tahun.
2. **Tagihan Iuran IPL & QRIS Resmi:** Warga membayar iuran bulanan dari HP langsung ke rekening/QRIS RT.
3. **Data Warga, Rumah & Kartu Keluarga (KK):** Terpusat di cloud agar tidak hilang saat pergantian pengurus / serah terima bendahara.
4. **Surat Pengantar RT/RW Digital:** Pengajuan surat mandiri oleh warga dengan validasi barcode resmi.
5. **Keamanan Lingkungan Terpadu:** Tombol Panic SOS darurat ke seluruh HP warga, streaming CCTV multi-pos, jadwal ronda digital, dan peringatan gempa bumi BMKG realtime.
6. **Marketplace Lapak UMKM Warga:** Etalase jualan produk dan jasa antar-tetangga terhubung langsung ke WhatsApp.

## Panduan & Artikel Terbaru
${articles.map((a) => `- [${a.title}](${SITE_URL}/artikel/${a.slug}): ${a.quickAnswer}`).join('\n')}
`;
fs.writeFileSync(path.join(publicDir, 'llms.txt'), llmsTxt, 'utf8');

console.log(`Generated ${articles.length} SEO articles, /artikel hub, sitemap.xml, and llms.txt successfully.`);
