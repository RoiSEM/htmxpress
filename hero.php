<?php
/** Native hero pattern helpers. No content or site settings are changed. @package HTMXPress */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/** Group the three patterns in the core inserter. */
function htmxpress_register_hero_category() {
	register_block_pattern_category( 'htmxpress-heroes', array( 'label' => __( 'HTMXPress Heroes', 'htmxpress' ) ) );
}
add_action( 'init', 'htmxpress_register_hero_category', 9 );

/** Reserve the bundled placeholder's intrinsic ratio, including already-inserted blocks. */
function htmxpress_hero_placeholder_dimensions( $html ) {
	if ( ! str_contains( $html, 'hero-placeholder.svg' ) ) {
		return $html;
	}
	$placeholder = get_template_directory_uri() . '/assets/images/hero-placeholder.svg';
	$processor = new WP_HTML_Tag_Processor( $html );
	while ( $processor->next_tag( 'IMG' ) ) {
		if ( $placeholder === $processor->get_attribute( 'src' ) && null === $processor->get_attribute( 'width' ) && null === $processor->get_attribute( 'height' ) ) {
			$processor->set_attribute( 'width', '800' );
			$processor->set_attribute( 'height', '720' );
		}
	}
	return $processor->get_updated_html();
}
add_filter( 'render_block_core/image', 'htmxpress_hero_placeholder_dimensions' );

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
