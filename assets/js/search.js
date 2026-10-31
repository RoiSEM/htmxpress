/* HTMXPress header search palette. Copyright (C) 2026 George Andrews, GPLv2 or later.
 *
 * Progressive enhancement: header.php prints a normal search form. When native
 * <dialog> is supported, this moves that same form into a modal palette with live
 * suggestions from the core REST search endpoint (title, URL, type only).
 * Combobox pattern: focus stays in the input; arrow keys set aria-activedescendant.
 * REST data is rendered with textContent only; URLs must be http(s) on this site.
 */
(function () {
	'use strict';

	const host = document.querySelector('.site-search[data-search-config]');
	if (!host || typeof HTMLDialogElement !== 'function' || !('showModal' in HTMLDialogElement.prototype) || !window.fetch || !window.URL) {
		return;
	}
	let config;
	try {
		config = JSON.parse(host.getAttribute('data-search-config'));
	} catch (e) {
		return;
	}
	const form = host.querySelector('form[role="search"]');
	const input = form && form.querySelector('input[name="s"]');
	if (!form || !input || !config.restUrl) {
		return;
	}

	const L = config.labels || {};
	const MIN = 2;
	const LIMIT = 8;
	const home = new URL(config.homeUrl || '/', window.location.href);
	const fmt = function (pattern, value) {
		return String(pattern || '').replace(/%[ds]/, value);
	};
	const decode = function (html) {
		// DOMParser never executes scripts; read text only.
		return new DOMParser().parseFromString(String(html || ''), 'text/html').body.textContent.trim();
	};
	const safeUrl = function (raw) {
		try {
			const url = new URL(raw, home);
			return (url.protocol === 'https:' || url.protocol === 'http:') && url.origin === home.origin ? url.href : null;
		} catch (e) {
			return null;
		}
	};
	const el = function (tag, className, text) {
		const node = document.createElement(tag);
		if (className) {
			node.className = className;
		}
		if (text) {
			node.textContent = text;
		}
		return node;
	};

	// Trigger button.
	// Icon-only trigger. Its accessible name stays "Search" (visually hidden text);
	// a tooltip shows "Search (⌘K)" / "Search (Ctrl+K)" on hover and keyboard focus.
	const toggle = el('button', 'search-toggle site-search__toggle');
	toggle.type = 'button';
	toggle.setAttribute('aria-haspopup', 'dialog');
	toggle.append(el('span', 'search-toggle-icon site-search__toggle-icon'), el('span', 'search-toggle-label site-search__toggle-label', L.open || 'Search'));
	toggle.firstChild.setAttribute('aria-hidden', 'true');
	const isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');
	toggle.setAttribute('aria-keyshortcuts', isMac ? 'Meta+K' : 'Control+K');
	const tip = el('span', 'search-toggle-tip site-search__toggle-tip', fmt(L.tooltip || '%s', isMac ? '⌘K' : 'Ctrl+K'));
	tip.setAttribute('role', 'tooltip');
	tip.id = 'site-search-tip-' + Math.random().toString(36).slice(2, 8);
	toggle.setAttribute('aria-describedby', tip.id);
	// Escape hides the tooltip without moving focus; it returns on the next hover/focus.
	toggle.addEventListener('keydown', function (event) {
		if (event.key === 'Escape') {
			toggle.classList.add('tip-dismissed', 'is-tooltip-dismissed');
		}
	});
	['mouseleave', 'blur'].forEach(function (type) {
		toggle.addEventListener(type, function () {
			toggle.classList.remove('tip-dismissed', 'is-tooltip-dismissed');
		});
	});

	// Dialog.
	const dialog = el('dialog', 'search-dialog site-search__dialog');
	const uid = 'site-search-' + Math.random().toString(36).slice(2, 8);
	const title = el('h2', 'screen-reader-text', L.dialog || 'Search');
	title.id = uid + '-title';
	dialog.setAttribute('aria-labelledby', title.id);
	const panel = el('div', 'search-panel site-search__panel');
	const bar = el('div', 'search-bar site-search__bar');
	const close = el('button', 'search-close site-search__close', L.close || 'Close');
	close.type = 'button';
	const status = el('p', 'search-status site-search__status');
	status.setAttribute('role', 'status');
	status.id = uid + '-status';
	const list = el('ul', 'search-results site-search__results');
	list.id = uid + '-listbox';
	list.setAttribute('role', 'listbox');
	list.setAttribute('aria-label', L.results || 'Results');
	const footer = el('div', 'search-footer site-search__footer');
	const viewAll = el('a', 'search-view-all site-search__view-all');
	footer.append(viewAll);

	input.setAttribute('role', 'combobox');
	input.setAttribute('aria-autocomplete', 'list');
	input.setAttribute('aria-expanded', 'false');
	input.setAttribute('aria-controls', list.id);
	input.setAttribute('aria-describedby', status.id);
	input.setAttribute('autocomplete', 'off');

	bar.append(form, close);
	panel.append(title, bar, status, list, footer);
	dialog.append(panel);
	host.append(toggle, tip); // Tooltip is a sibling, not a child: the button name stays exactly "Search".
	document.body.append(dialog);
	host.classList.add('is-enhanced');

	let timer = 0;
	let controller = null;
	let seq = 0;
	let active = -1;
	let options = [];

	function viewAllUrl(query) {
		const url = new URL(form.getAttribute('action') || home.href, home);
		url.searchParams.set('s', query);
		return url.href;
	}
	function setStatus(text, busy) {
		status.textContent = text;
		dialog.setAttribute('aria-busy', busy ? 'true' : 'false');
	}
	function setActive(index) {
		options.forEach(function (option, i) {
			option.setAttribute('aria-selected', i === index ? 'true' : 'false');
		});
		active = index;
		if (index >= 0 && options[index]) {
			input.setAttribute('aria-activedescendant', options[index].id);
			options[index].scrollIntoView({ block: 'nearest' });
		} else {
			input.removeAttribute('aria-activedescendant');
		}
	}
	function clearResults() {
		list.replaceChildren();
		options = [];
		setActive(-1);
		input.setAttribute('aria-expanded', 'false');
	}
	function updateFooter(query) {
		viewAll.hidden = query.length === 0;
		viewAll.href = viewAllUrl(query);
		viewAll.textContent = fmt(L.viewAll || '%s', query);
	}
	function render(items, query) {
		clearResults();
		items.forEach(function (item, i) {
			const url = safeUrl(item.url);
			const text = decode(item.title);
			if (!url || !text) {
				return;
			}
			const option = el('li', 'search-result site-search__result');
			option.id = uid + '-option-' + i;
			option.setAttribute('role', 'option');
			option.setAttribute('aria-selected', 'false');
			option.dataset.url = url;
			const type = (config.types && config.types[item.subtype]) || L.term || '';
			option.append(el('span', 'search-result-title site-search__result-title', text), el('span', 'search-result-type site-search__result-type', type));
			list.append(option);
			options.push(option);
		});
		input.setAttribute('aria-expanded', options.length ? 'true' : 'false');
		setStatus(options.length ? fmt(L.count, options.length) : fmt(L.empty, query), false);
	}
	function search(query) {
		if (controller) {
			controller.abort();
		}
		const mine = ++seq;
		controller = new AbortController();
		const url = new URL(config.restUrl, home);
		url.searchParams.set('search', query);
		url.searchParams.set('per_page', String(LIMIT));
		url.searchParams.set('_fields', 'id,title,url,type,subtype');
		setStatus(L.loading || '…', true);
		fetch(url.href, { signal: controller.signal, credentials: 'omit', headers: { Accept: 'application/json' } })
			.then(function (response) {
				if (!response.ok) {
					throw new Error('HTTP ' + response.status);
				}
				return response.json();
			})
			.then(function (data) {
				if (mine === seq) {
					render(Array.isArray(data) ? data.slice(0, LIMIT) : [], query);
				}
			})
			.catch(function (error) {
				if (mine !== seq || error.name === 'AbortError') {
					return;
				}
				clearResults();
				setStatus(L.error || '', false);
			});
	}
	function onInput() {
		const query = input.value.trim();
		window.clearTimeout(timer);
		updateFooter(query);
		if (query.length < MIN) {
			if (controller) {
				controller.abort();
			}
			seq++;
			clearResults();
			setStatus(query.length ? fmt(L.minChars, MIN) : '', false);
			return;
		}
		timer = window.setTimeout(function () {
			search(query);
		}, 200);
		// Invalidate the previous query now, not when the debounce fires, so an
		// older response can never render under a newer query.
		if (controller) {
			controller.abort();
		}
		seq++;
		clearResults();
		setStatus(L.loading || '…', true);
	}
	function go(index) {
		if (options[index]) {
			window.location.assign(options[index].dataset.url);
		}
	}

	let returnTo = null;
	function openPalette() {
		if (dialog.open) {
			return;
		}
		returnTo = document.activeElement && document.activeElement !== document.body ? document.activeElement : toggle;
		dialog.showModal();
		input.focus();
		input.select();
		onInput();
	}

	toggle.addEventListener('click', openPalette);
	close.addEventListener('click', function () {
		dialog.close();
	});
	dialog.addEventListener('click', function (event) {
		if (event.target === dialog) {
			dialog.close(); // Backdrop: the click landed outside the panel.
		}
	});
	dialog.addEventListener('close', function () {
		window.clearTimeout(timer);
		if (controller) {
			controller.abort();
		}
		seq++;
		const target = returnTo && document.contains(returnTo) ? returnTo : toggle;
		target.focus();
	});
	input.addEventListener('input', onInput);
	input.addEventListener('keydown', function (event) {
		if (event.key === 'Escape') {
			// A search input would otherwise spend the first Escape clearing its text.
			event.preventDefault();
			dialog.close();
			return;
		}
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			if (!options.length) {
				return;
			}
			event.preventDefault();
			const step = event.key === 'ArrowDown' ? 1 : -1;
			// Cycle through options and a "none" state (-1) that leaves Enter to submit.
			let next = active + step;
			if (next >= options.length) {
				next = -1;
			} else if (next < -1) {
				next = options.length - 1;
			}
			setActive(next);
		} else if (event.key === 'Enter' && active >= 0) {
			event.preventDefault();
			go(active);
		}
	});
	list.addEventListener('click', function (event) {
		const option = event.target.closest('[role="option"]');
		if (option) {
			go(options.indexOf(option));
		}
	});
	list.addEventListener('mousemove', function (event) {
		const option = event.target.closest('[role="option"]');
		if (option && options.indexOf(option) !== active) {
			setActive(options.indexOf(option));
		}
	});

	// Cmd/Ctrl+K opens the palette unless the user is typing somewhere.
	document.addEventListener('keydown', function (event) {
		if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && (event.key === 'k' || event.key === 'K')) {
			const target = event.target;
			const editing = target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
			if (editing || dialog.open) {
				return;
			}
			event.preventDefault();
			openPalette();
		}
	});
}());
