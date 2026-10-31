/* HTMXPress primary navigation. Copyright (C) 2026 George Andrews, GPLv2 or later.
 *
 * Progressive enhancement for the server-rendered wp_nav_menu() output in
 * header.php. Without this script every menu link stays visible as nested lists.
 * Parent links are never hijacked: each parent gets a separate disclosure button.
 * Translated labels come from data attributes printed by PHP.
 */
(function () {
	'use strict';

	const nav = document.getElementById('site-navigation');
	if (!nav || !window.matchMedia || nav.classList.contains('is-enhanced')) {
		return;
	}
	const panel = nav.querySelector('.menu-panel');
	const menu = panel && panel.querySelector('ul.menu');
	if (!menu || !menu.querySelector('li')) {
		return;
	}

	// Keep in sync with the compact-header media query in style.css.
	const mobile = window.matchMedia('(max-width: 75rem)');
	const submenuLabel = nav.getAttribute('data-submenu-label') || '%s';
	let uid = 0;

	function label(text) {
		return submenuLabel.split('%s').join(text);
	}

	// Mobile disclosure button.
	const menuToggle = document.createElement('button');
	menuToggle.type = 'button';
	menuToggle.className = 'menu-toggle main-navigation__toggle';
	menuToggle.setAttribute('aria-expanded', 'false');
	menuToggle.setAttribute('aria-controls', panel.id);
	const bars = document.createElement('span');
	bars.className = 'menu-toggle-bars main-navigation__toggle-bars';
	bars.setAttribute('aria-hidden', 'true');
	const text = document.createElement('span');
	text.textContent = nav.getAttribute('data-menu-label') || 'Menu';
	menuToggle.append(bars, text);
	nav.insertBefore(menuToggle, panel);

	// Separate submenu toggle after each parent link.
	menu.querySelectorAll('li.menu-item-has-children').forEach(function (li) {
		const link = li.querySelector(':scope > a');
		const sub = li.querySelector(':scope > .sub-menu');
		if (!link || !sub) {
			return;
		}
		if (!sub.id) {
			sub.id = nav.id + '-sub-menu-' + (++uid);
		}
		const button = document.createElement('button');
		button.type = 'button';
		button.className = 'submenu-toggle main-navigation__submenu-toggle';
		button.setAttribute('aria-expanded', 'false');
		button.setAttribute('aria-controls', sub.id);
		button.setAttribute('aria-label', label(link.textContent.trim()));
		const chevron = document.createElement('span');
		chevron.className = 'submenu-toggle-icon main-navigation__submenu-icon';
		chevron.setAttribute('aria-hidden', 'true');
		button.append(chevron);
		link.after(button);
	});

	// The last two top-level dropdowns align to the inline end to stay on screen.
	const top = Array.prototype.slice.call(menu.children);
	top.slice(-2).forEach(function (li) {
		li.classList.add('align-end', 'main-navigation__item--align-end');
	});

	nav.classList.add('is-enhanced');

	function setOpen(li, open) {
		const button = li.querySelector(':scope > .submenu-toggle');
		if (!button) {
			return;
		}
		li.classList.toggle('is-open', open);
		button.setAttribute('aria-expanded', String(open));
		if (!open) {
			li.querySelectorAll('.is-open').forEach(function (child) {
				setOpen(child, false);
			});
		}
	}
	function closeAll() {
		nav.querySelectorAll('li.is-open').forEach(function (li) {
			setOpen(li, false);
		});
	}
	function setPanel(open) {
		nav.classList.toggle('is-open', open);
		menuToggle.setAttribute('aria-expanded', String(open));
		if (!open) {
			closeAll();
		}
	}

	nav.addEventListener('click', function (event) {
		const button = event.target.closest('.submenu-toggle');
		if (button) {
			const li = button.parentElement;
			const willOpen = !li.classList.contains('is-open');
			if (willOpen) {
				Array.prototype.forEach.call(li.parentElement.children, function (sibling) {
					if (sibling !== li) {
						setOpen(sibling, false);
					}
				});
			}
			setOpen(li, willOpen);
			return;
		}
		if (event.target.closest('.menu-toggle')) {
			setPanel(!nav.classList.contains('is-open'));
		}
	});

	document.addEventListener('click', function (event) {
		if (!nav.contains(event.target)) {
			setPanel(false);
		}
	});

	document.addEventListener('keydown', function (event) {
		if (event.key !== 'Escape') {
			return;
		}
		const active = document.activeElement;
		let openItem = null;
		if (nav.contains(active)) {
			if (active.matches('.submenu-toggle') && active.parentElement.classList.contains('is-open')) {
				openItem = active.parentElement;
			} else {
				let li = active.closest('li');
				while (li && nav.contains(li)) {
					if (li.classList.contains('is-open')) {
						openItem = li;
						break;
					}
					li = li.parentElement.closest('li');
				}
			}
		}
		if (!openItem) {
			const open = nav.querySelectorAll('li.is-open');
			openItem = open.length ? open[open.length - 1] : null;
		}
		if (openItem) {
			setOpen(openItem, false);
			openItem.querySelector(':scope > .submenu-toggle').focus();
			event.preventDefault();
		} else if (nav.classList.contains('is-open')) {
			setPanel(false);
			menuToggle.focus();
			event.preventDefault();
		}
	});

	// Tabbing out of the navigation closes desktop dropdowns.
	nav.addEventListener('focusout', function (event) {
		if (event.relatedTarget && !nav.contains(event.relatedTarget) && !mobile.matches) {
			closeAll();
		}
	});

	mobile.addEventListener('change', function () {
		setPanel(false);
	});
}());
