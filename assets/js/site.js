// edgaralaniz.com: small enhancements. The page works without this file.
{
	document.documentElement.classList.add('js');
	const year = document.getElementById('year');
	if (year) year.textContent = new Date().getFullYear();

	// Show the newest builds first, with a button for the rest
	const grid = document.getElementById('projects-grid');
	const more = document.getElementById('show-all');
	const total = grid ? grid.querySelectorAll('.card').length : 0;
	if (grid && more && total > 9) {
		grid.classList.add('collapsed');
		more.textContent = `Show all ${total} builds`;
		more.hidden = false;
		more.addEventListener('click', () => {
			grid.classList.remove('collapsed');
			more.hidden = true;
		});
	}

	// Send the contact form without leaving the page
	const form = document.getElementById('contact-form');
	const status = document.getElementById('form-status');
	if (form && status && window.fetch) {
		form.addEventListener('submit', async e => {
			e.preventDefault();
			const button = form.querySelector('button[type=submit]');
			button.disabled = true;
			status.textContent = 'Sending...';
			try {
				const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
				if (!res.ok) throw new Error(res.status);
				form.reset();
				status.textContent = "Thanks, your message is on its way. I'll reply soon.";
			} catch (err) {
				status.textContent = 'That didn\'t go through. Please try again in a minute, or reach me on LinkedIn.';
			} finally {
				button.disabled = false;
			}
		});
	}
}
