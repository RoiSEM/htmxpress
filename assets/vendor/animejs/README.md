# Anime.js runtime attribution and rebuild

- Upstream: https://github.com/juliangarnier/anime
- Package: `animejs@4.5.0`, https://registry.npmjs.org/animejs/-/animejs-4.5.0.tgz
- Copyright (c) 2025 Julian Garnier. MIT license; full notice in `LICENSE.md`.
- npm archive SHA-512 (base64):
  `NQimYX+lz8WaXonGS9zVVoviCIAjONeJayxacUditaivYLqyXgGjFKjuyl0aUUhFKm5MriX9ty1TGovNzoJQWA==`

`anime-core.min.js` is a tree-shaken browser bundle exposing only `animate` and
`stagger` as `window.HTMXPressAnime`. It is not the full Anime.js API or the GSAP
library. Unused scroll, layout, dragging, text, and SVG helpers are not separately
exposed in this build. The readable matching source is `anime-core.js`; only the
minified file is registered/loaded by the theme. No source map or remote runtime
request is required. All third-party code in these generated bundles retains the
upstream MIT license; original parent-theme integration code remains GPLv2+.

Installation and normal theme development need no build tools. To update the
vendor bundle deliberately, review the new package/license and update the pinned
version/integrity in the developer-only `tests/build-motion.py`. For this version,
install `esbuild@0.25.12` outside the theme, then run from the developer checkout:

```sh
python3 tests/build-motion.py --esbuild /path/to/node_modules/.bin/esbuild --scratch /path/to/scratch
```

The script verifies the npm archive integrity before extraction, rejects unsafe
archive entries, and produces both source and minified output from this entry:

```js
export { animate } from './package/dist/modules/animation/index.js';
export { stagger } from './package/dist/modules/utils/stagger.js';
```

No project Node.js dependency is installed or executed for site visitors. Retain
this attribution, the readable source, and the license with distributed copies.
Additional modules are deferred; enable them deliberately and remeasure rather
than loading the complete library by default.
