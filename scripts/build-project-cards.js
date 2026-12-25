// Writes the project cards and the stats row straight into index.html,
// between the PROJECT-CARDS and STATS markers, from portfolio_projects_public.json.
// The GitHub Actions workflow runs this after it updates the view counts.
// Run: node scripts/build-project-cards.js
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const projects = JSON.parse(fs.readFileSync(path.join(root, 'portfolio_projects_public.json'), 'utf8'));
const indexPath = path.join(root, 'index.html');

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function videoId(url) {
	if (!url) return null;
	const patterns = [
		/youtube\.com\/watch\?v=([^&]+)/,
		/youtu\.be\/([^?]+)/,
		/youtube\.com\/shorts\/([^?]+)/,
		/^([a-zA-Z0-9_-]{11})$/
	];
	for (const p of patterns) { const m = url.match(p); if (m) return m[1]; }
	return null;
}

function short(n) {
	if (n >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
	if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
	if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
	return String(n || 0);
}

function when(iso) {
	if (!iso) return '';
	const d = new Date(iso);
	return `${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

const visible = projects
	.filter(p => p.visibility_recommendation === 'Projects Page (Public)' || p.visibility_recommendation === 'Homepage')
	// Videos the workflow hasn't looked up yet have no date; they're the newest, so they go first
	.sort((a, b) => (b.publishedAt ? new Date(b.publishedAt) : Infinity) - (a.publishedAt ? new Date(a.publishedAt) : Infinity) || 0);

const cards = visible.map(p => {
	const id = videoId(p.youtube_url);
	const title = p.title || 'Title loads from YouTube on the next update';
	const img = id ? `<img src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy" decoding="async">` : '';
	const views = p.youtube_views ? `<span>${short(p.youtube_views)} views</span>` : '';
	return `<a class="card" href="${esc(p.youtube_url)}" target="_blank" rel="noopener">` +
		`<div class="thumb">${img}${views}</div>` +
		`<h3>${esc(title)}</h3>` +
		`<p class="meta">${[esc(p.channel), when(p.publishedAt)].filter(Boolean).join(' · ')}</p>` +
		`<p class="role">${esc(p.my_role || '')}</p></a>`;
});

const totalViews = visible.reduce((sum, p) => sum + (p.youtube_views || 0), 0);
const years = visible.filter(p => p.publishedAt).map(p => new Date(p.publishedAt).getUTCFullYear());
const firstYear = years.length ? Math.min(...years) : '';
const stats = [
	[String(visible.length), 'Builds on YouTube'],
	[short(totalViews), 'Combined views on those videos'],
	[String(firstYear), 'Year I joined the team']
].map(([n, label]) => `<div><dt>${label}</dt><dd>${n}</dd></div>`);

let html = fs.readFileSync(indexPath, 'utf8');
const eol = html.includes('\r\n') ? '\r\n' : '\n';

function fill(name, lines) {
	const re = new RegExp(`(<!-- ${name}:START -->)[\\s\\S]*?(\\r?\\n([\\t ]*)<!-- ${name}:END -->)`);
	const m = html.match(re);
	if (!m) { console.error(`${name} markers not found in index.html`); process.exit(1); }
	const indent = m[3];
	html = html.replace(re, () => m[1] + lines.map(l => eol + indent + l).join('') + m[2]);
}

fill('PROJECT-CARDS', cards);
fill('STATS', stats);
fs.writeFileSync(indexPath, html);
console.log(`Wrote ${cards.length} project cards and the stats row into index.html`);
