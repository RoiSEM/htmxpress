<?php
/**
 * Title: Hero — Text-led
 * Slug: htmxpress/hero-text-led
 * Categories: htmxpress-heroes
 * Post Types: page
 * Viewport Width: 1280
 * Description: Native-block hero. Use the Hero page template, set your page title, and edit text and button destinations. Replace the title block with an H1 Heading for custom copy.
 * Inserter: yes
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
?>
<!-- wp:group {"align":"full","className":"hero hero--editorial","layout":{"type":"default"}} -->
<div class="wp-block-group alignfull hero hero--editorial"><!-- wp:paragraph {"className":"hero__eyebrow"} -->
<p class="hero__eyebrow"><?php esc_html_e( 'Your introduction', 'htmxpress' ); ?></p>
<!-- /wp:paragraph -->
<!-- wp:post-title {"level":1,"className":"hero__title"} /-->
<!-- wp:paragraph {"className":"hero__description"} -->
<p class="hero__description"><?php esc_html_e( 'Introduce what you do, who you help, and the next step you want visitors to take.', 'htmxpress' ); ?></p>
<!-- /wp:paragraph -->
<!-- wp:buttons {"className":"hero__actions"} -->
<div class="wp-block-buttons hero__actions"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button"><?php esc_html_e( 'Primary action', 'htmxpress' ); ?></a></div>
<!-- /wp:button -->
<!-- wp:button {"className":"is-style-outline"} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button"><?php esc_html_e( 'Learn more', 'htmxpress' ); ?></a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group -->
