// Writes the project cards straight into index.html, between the
// PROJECT-CARDS markers, so the Projects section shows even before
// (or without) JavaScript. portfolio.js still re-renders them on load.
// Run: node scripts/build-project-cards.js
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const projects = JSON.parse(fs.readFileSync(path.join(root, 'portfolio_projects_public.json'), 'utf8'));
const indexPath = path.join(root, 'index.html');

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function extractVideoId(url) {
	if (!url) return null;
	const patterns = [
		/(?:https?:\/\/)?(?:www\.)?youtube\.com\/watch\?v=([^&]+)/,
		/(?:https?:\/\/)?(?:www\.)?youtu\.be\/([^?]+)/,
		/(?:https?:\/\/)?(?:www\.)?youtube\.com\/shorts\/([^?]+)/,
		/^([a-zA-Z0-9_-]{11})$/
	];
	for (const p of patterns) { const m = url.match(p); if (m) return m[1]; }
	return null;
}

function formatViewCount(v) {
	if (!v) return 'Views unavailable';
	if (v >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'M views';
	if (v >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, '') + 'K views';
	return v.toLocaleString('en-US') + ' views';
}

const visible = projects
	.filter(p => p.visibility_recommendation === 'Projects Page (Public)' || p.visibility_recommendation === 'Homepage')
	.sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));

const indent = '\t\t\t\t\t\t';
const cards = visible.map(p => {
	const id = extractVideoId(p.youtube_url);
	const title = p.title || 'Untitled';
	const thumb = id
		? `<img src="https://img.youtube.com/vi/${esc(id)}/maxresdefault.jpg" alt="${esc(title)}" loading="lazy" decoding="async">`
		: '<div class="project-thumbnail-empty">No image</div>';
	const link = p.youtube_url
		? `<a class="project-card-link" href="${esc(p.youtube_url)}" target="_blank" rel="noopener">Watch on YouTube</a>`
		: '';
	return `${indent}<div class="project-card">` +
		`<div class="project-thumbnail">${thumb}</div>` +
		`<div class="project-card-content"><div class="project-card-header">` +
		`<h3 class="project-card-title">${esc(title)}</h3>` +
		`<div class="project-card-meta">${esc(p.channel || '')} • ${formatViewCount(p.youtube_views)}</div>` +
		`</div><p class="project-card-hook">${esc(p.my_role || '')}</p>${link}</div></div>`;
});

const html = fs.readFileSync(indexPath, 'utf8');
const eol = html.includes('\r\n') ? '\r\n' : '\n';
const re = /(<!-- PROJECT-CARDS:START -->)[\s\S]*?(\r?\n[\t ]*<!-- PROJECT-CARDS:END -->)/;
if (!re.test(html)) { console.error('PROJECT-CARDS markers not found in index.html'); process.exit(1); }
fs.writeFileSync(indexPath, html.replace(re, () => html.match(re)[1] + eol + cards.join(eol) + html.match(re)[2]));
console.log(`Wrote ${visible.length} project cards into index.html`);
