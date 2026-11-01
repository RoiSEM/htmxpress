/** Early head script reads localStorage before body paint to eliminate theme flash. */
(function () {
	'use strict';
	var root = document.documentElement;
	var key = 'htmxpress-appearance';
	var ownerDefault = root.getAttribute('data-htmxpress-appearance') || 'system';
	var enabled = root.getAttribute('data-htmxpress-switching') === 'true';
	var preference = ownerDefault;
	try {
		var saved = localStorage.getItem(key);
		if (enabled && (saved === 'light' || saved === 'dark' || saved === 'system')) preference = saved;
	} catch (e) {}
	root.setAttribute('data-htmxpress-appearance', preference);
})();
