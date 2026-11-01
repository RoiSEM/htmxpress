<?php
/** Real WordPress pattern registration and template acceptance. CLI only. */
if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) { exit; }
$registry = WP_Block_Patterns_Registry::get_instance();
$checks = array();
foreach ( array( 'htmxpress/hero-text-led', 'htmxpress/hero-split', 'htmxpress/hero-centered' ) as $name ) {
	$checks[ $name . ' registered' ] = $registry->is_registered( $name );
	$pattern = $registry->get_registered( $name );
	$checks[ $name . ' native editable markup' ] = $pattern && str_contains( $pattern['content'], '<!-- wp:post-title {"level":1' ) && ! str_contains( $pattern['content'], '<!-- wp:htmxpress/' );
	$checks[ $name . ' H1 detected without rendering' ] = $pattern && htmxpress_content_has_h1( $pattern['content'] );
}
$checks['template available to pages'] = in_array( 'Hero page', wp_get_theme()->get_page_templates(), true );
$placeholder_html = '<figure><img src="' . esc_url( get_template_directory_uri() . '/assets/images/hero-placeholder.svg' ) . '" alt="" /></figure>';
$sized = htmxpress_hero_placeholder_dimensions( $placeholder_html );
$checks['placeholder gets intrinsic dimensions'] = str_contains( $sized, 'width="800"' ) && str_contains( $sized, 'height="720"' );
$checks['dimension filter is idempotent'] = $sized === htmxpress_hero_placeholder_dimensions( $sized );
$other = '<img src="https://example.org/hero-placeholder.svg" alt="External image" />';
$checks['unrelated image unchanged'] = $other === htmxpress_hero_placeholder_dimensions( $other );
$authored = str_replace( 'alt=""', 'width="400" height="360" alt=""', $placeholder_html );
$checks['authored dimensions unchanged'] = $authored === htmxpress_hero_placeholder_dimensions( $authored );
$checks['native H1 markup detected'] = htmxpress_content_has_h1( '<!-- wp:heading {"level":1} --><h1>Custom title</h1><!-- /wp:heading -->' );
$checks['H2 is not an H1'] = ! htmxpress_content_has_h1( '<h2>Subheading</h2>' );
$checks['default Post Title H2 is not an H1'] = ! htmxpress_content_has_h1( '<!-- wp:post-title /-->' );
$checks['headings inside comments not counted'] = ! htmxpress_content_has_h1( '<!-- <h1>Not visible</h1> -->' );
$checks['hero title defaults do not overwrite child CSS'] = ! str_contains( htmxpress_typography_css(), '--htmxpress-hero-title-size:' );
$before = get_theme_mods();
try {
	set_theme_mod( 'htmxpress_font_size_h1', 48 );
	$checks['owner H1 control overrides hero title size'] = str_contains( htmxpress_typography_css(), '--htmxpress-hero-title-size:3rem;' );
} finally {
	if ( false === $before ) { remove_theme_mods(); } else { update_option( 'theme_mods_' . get_option( 'stylesheet' ), $before ); }
	$checks['owner settings restored'] = get_theme_mods() === $before;
}
foreach ( $checks as $name => $passed ) { WP_CLI::log( ( $passed ? 'PASS ' : 'FAIL ' ) . $name ); }
if ( in_array( false, $checks, true ) ) { WP_CLI::error( 'Hero integration failed.' ); }
WP_CLI::success( count( $checks ) . ' hero integration assertions passed.' );
