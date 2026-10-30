<?php
/**
 * Integration assertions. Run with wp eval-file against an isolated test site.
 *
 * @package HTMXPress
 */

if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) {
	exit( "Run using wp eval-file on a disposable WordPress installation.\n" );
}

$htmxpress_checks = array(
	'classic parent selected' => 'htmxpress' === get_template(),
	'not a block theme'       => ! wp_is_block_theme(),
	'title support'          => current_theme_supports( 'title-tag' ),
	'feed support'           => current_theme_supports( 'automatic-feed-links' ),
	'featured images'        => current_theme_supports( 'post-thumbnails' ),
	'custom logo'            => current_theme_supports( 'custom-logo' ),
	'responsive embeds'      => current_theme_supports( 'responsive-embeds' ),
	'editor styles'          => current_theme_supports( 'editor-styles' ),
	'wide alignment'         => current_theme_supports( 'align-wide' ),
	'primary menu location'  => isset( get_registered_nav_menus()['primary'] ),
	'page template resolves' => (bool) locate_template( 'page.php' ),
);

htmxpress_scripts();
$htmxpress_styles = wp_styles();
$htmxpress_parent = $htmxpress_styles->registered['htmxpress-style'] ?? null;
$htmxpress_checks['parent stylesheet enqueued'] = wp_style_is( 'htmxpress-style', 'enqueued' );
$htmxpress_checks['parent stylesheet URL'] = $htmxpress_parent && get_template_directory_uri() . '/style.css' === $htmxpress_parent->src;
$htmxpress_checks['parent stylesheet version'] = $htmxpress_parent && wp_get_theme( get_template() )->get( 'Version' ) === $htmxpress_parent->ver;
$htmxpress_checks['no HTMX or jQuery enqueued'] = ! wp_script_is( 'htmxpress-htmx', 'enqueued' ) && ! wp_script_is( 'jquery', 'enqueued' );

if ( is_child_theme() ) {
	$htmxpress_child = $htmxpress_styles->registered['htmxpress-child-style'] ?? null;
	$htmxpress_checks['child stylesheet enqueued'] = wp_style_is( 'htmxpress-child-style', 'enqueued' );
	$htmxpress_checks['child stylesheet URL'] = $htmxpress_child && get_stylesheet_uri() === $htmxpress_child->src;
	$htmxpress_checks['child stylesheet version'] = $htmxpress_child && wp_get_theme()->get( 'Version' ) === $htmxpress_child->ver;
	$htmxpress_checks['child stylesheet follows parent'] = $htmxpress_child && in_array( 'htmxpress-style', $htmxpress_child->deps, true );
}

$htmxpress_failures = 0;
foreach ( $htmxpress_checks as $htmxpress_label => $htmxpress_passed ) {
	WP_CLI::log( ( $htmxpress_passed ? 'PASS ' : 'FAIL ' ) . $htmxpress_label );
	if ( ! $htmxpress_passed ) {
		++$htmxpress_failures;
	}
}
if ( $htmxpress_failures ) {
	WP_CLI::error( sprintf( '%d integration assertions failed.', $htmxpress_failures ) );
}
WP_CLI::success( sprintf( '%d integration assertions passed.', count( $htmxpress_checks ) ) );
