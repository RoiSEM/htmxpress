/* HTMXPress parent motion. Copyright (C) 2026 George Andrews, GPLv2 or later. */
(function () {
	'use strict';

	const anime = window.HTMXPressAnime;
	if (!anime || !window.matchMedia || !window.IntersectionObserver) {
		return;
	}

	const root = document.documentElement;
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
	const print = window.matchMedia('print');
	const active = new Map();
	const revealed = new WeakSet();
	let observer;
	let entered = false;

	function animate(element, options) {
		// Do not move a control while someone is interacting with it.
		if (element.contains(document.activeElement)) {
			return;
		}
		const animation = anime.animate(element, Object.assign({
			duration: 560,
			ease: 'out(3)',
			onComplete: function (self) {
				self.revert();
				active.delete(self);
			}
		}, options));
		active.set(animation, element);
	}

	function stop() {
		if (observer) {
			observer.disconnect();
		}
		active.forEach(function (element, animation) {
			animation.revert();
		});
		active.clear();
		root.classList.remove('htmxpress-motion');
	}

	function start() {
		stop();
		if (reduced.matches || print.matches) {
			return;
		}
		root.classList.add('htmxpress-motion');

		// Branding/navigation settle into place; primary content and LCP images
		// are never hidden or held behind an entrance animation.
		if (!entered) {
			entered = true;
			const branding = document.querySelector('.site-branding');
			if (branding) {
				animate(branding, { translateY: [-10, 0] });
			}
			const links = document.querySelectorAll('.main-navigation > div > ul > li, .main-navigation > ul > li');
			links.forEach(function (item, index) {
				animate(item, { translateY: [-6, 0], delay: Math.min(index, 5) * 40 });
			});
		}

		observer = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (!entry.isIntersecting) {
					return;
				}
				observer.unobserve(entry.target);
				revealed.add(entry.target);
				animate(entry.target, { translateY: [20, 0], opacity: [0.65, 1] });
			});
		}, { threshold: 0.12 });

		const targets = document.querySelectorAll('.site-main > article > .entry-header, .entry-content > h2, .entry-content > h3, .entry-content > .wp-block-image');
		targets.forEach(function (element) {
			// No pre-hiding: every target stays readable if JS or a request fails.
			if (!revealed.has(element) && element.getBoundingClientRect().top >= window.innerHeight) {
				observer.observe(element);
			}
		});
	}

	document.addEventListener('focusin', function (event) {
		active.forEach(function (element, animation) {
			if (element.contains(event.target)) {
				animation.revert();
				active.delete(animation);
			}
		});
	});
	reduced.addEventListener('change', start);
	print.addEventListener('change', start);
	window.addEventListener('pagehide', stop);
	window.addEventListener('pageshow', function (event) {
		if (event.persisted) {
			start();
		}
	});
	start();
}());
