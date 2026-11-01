<?php
/** Native hero pattern helpers. No content or site settings are changed. @package HTMXPress */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/** Group the three patterns in the core inserter. */
function htmxpress_register_hero_category() {
	register_block_pattern_category( 'htmxpress-heroes', array( 'label' => __( 'HTMXPress Heroes', 'htmxpress' ) ) );
}
add_action( 'init', 'htmxpress_register_hero_category', 9 );

/** Detect authored/static H1 markup or an explicitly H1 dynamic Post Title block. */
function htmxpress_content_has_h1( $content ) {
	$processor = new WP_HTML_Tag_Processor( $content );
	if ( $processor->next_tag( 'H1' ) ) {
		return true;
	}
	return htmxpress_blocks_have_h1( parse_blocks( $content ) );
}

/** Inspect block structure, without rendering dynamic or reusable content. */
function htmxpress_blocks_have_h1( $blocks ) {
	foreach ( $blocks as $block ) {
		if ( 'core/post-title' === $block['blockName'] && 1 === (int) ( $block['attrs']['level'] ?? 2 ) ) {
			return true;
		}
		if ( htmxpress_blocks_have_h1( $block['innerBlocks'] ) ) {
			return true;
		}
	}
	return false;
}
