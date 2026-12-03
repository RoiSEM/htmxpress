/** Appearance enhancement. Native CSS handles the owner default without JS. */
(function () {
	'use strict';
	var root = document.documentElement;
	var key = 'htmxpress-appearance';
	var ownerDefault = root.getAttribute('data-htmxpress-appearance') || 'system';
	var enabled = root.getAttribute('data-htmxpress-switching') === 'true';
	var preference = ownerDefault;
	var control;
	var host, toggle, panel;

	function sync() {
		if (!host) return;
		host.querySelectorAll('[data-appearance-icon]').forEach(function (icon) {
			icon.hidden = icon.getAttribute('data-appearance-icon') !== preference;
		});
		host.querySelectorAll('[data-appearance-value]').forEach(function (button) {
			button.setAttribute('aria-pressed', String(button.getAttribute('data-appearance-value') === preference));
		});
	}

	function close(restoreFocus) {
		if (!panel) return;
		panel.hidden = true;
		toggle.setAttribute('aria-expanded', 'false');
		if (restoreFocus) toggle.focus();
	}

	function valid(value) {
		return value === 'light' || value === 'dark' || value === 'system';
	}

	function apply(value) {
		preference = valid(value) ? value : ownerDefault;
		root.setAttribute('data-htmxpress-appearance', preference);
		if (control) control.value = preference;
		sync();
	}

	try {
		var saved = localStorage.getItem(key);
		if (enabled && valid(saved)) preference = saved;
	} catch (error) { /* Storage denial must not prevent switching. */ }
	preference = root.getAttribute('data-htmxpress-appearance') || preference;

	document.addEventListener('DOMContentLoaded', function () {
		control = document.getElementById('htmxpress-appearance');
		if (!enabled || !control) return;
		control.value = preference;
		host = control.closest('.appearance-switcher');
		toggle = host.querySelector('.appearance-switcher__toggle');
		panel = host.querySelector('.appearance-switcher__panel');
		if (!toggle || !panel) return;
		sync();
		toggle.hidden = false;
		toggle.addEventListener('click', function () {
			if (!panel.hidden) { close(false); return; }
			panel.hidden = false;
			toggle.setAttribute('aria-expanded', 'true');
			panel.querySelector('[aria-pressed="true"]').focus();
		});
		panel.addEventListener('click', function (event) {
			var button = event.target.closest('[data-appearance-value]');
			if (!button) return;
			apply(button.getAttribute('data-appearance-value'));
			try { localStorage.setItem(key, preference); } catch (error) { /* Session-only choice. */ }
			close(true);
		});
		host.addEventListener('keydown', function (event) {
			if (event.key === 'Escape' && !panel.hidden) { event.preventDefault(); event.stopPropagation(); close(true); }
		});
		host.addEventListener('focusout', function (event) {
			if (event.relatedTarget && !host.contains(event.relatedTarget)) close(false);
		});
		document.addEventListener('click', function (event) {
			if (!host.contains(event.target)) close(false);
		});
		control.addEventListener('change', function () {
			apply(control.value);
			try { localStorage.setItem(key, preference); } catch (error) { /* Session-only choice. */ }
		});
	});

	window.addEventListener('storage', function (event) {
		if (enabled && (event.key === key || event.key === null)) apply(event.newValue);
	});
}());
