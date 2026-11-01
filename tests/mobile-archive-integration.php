<?php
/** CLI-only mobile archive controls and query guard regressions. */
if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) { exit; }
if ( ! function_exists( 'htmxpress_mobile_archive_enabled' ) ) { WP_CLI::error( 'Mobile archive helper is missing.' ); }
require_once ABSPATH . WPINC . '/class-wp-customize-manager.php';
$checks = array();
$manager = new WP_Customize_Manager();
htmxpress_customize_archive( $manager );
$setting = $manager->get_setting( 'htmxpress_mobile_archive' );
$checks['owner control registered'] = (bool) $setting && (bool) $manager->get_control( 'htmxpress_mobile_archive' );
$checks['new installs default to ordinary archives'] = false === $setting->default;
$checks['false sanitized'] = false === $setting->sanitize( '0' );
$checks['true sanitized'] = true === $setting->sanitize( '1' );
$saved_query = $GLOBALS['wp_query'];
$enabled = false;
$filter = function () use ( &$enabled ) { return $enabled; };
add_filter( 'theme_mod_htmxpress_mobile_archive', $filter );
try {
	$GLOBALS['wp_query'] = new WP_Query();
	$GLOBALS['wp_query']->is_home = true;
	$checks['disabled on blog when off'] = ! htmxpress_mobile_archive_enabled();
	$enabled = true;
	foreach ( array( 'is_home', 'is_category', 'is_tag', 'is_author', 'is_date' ) as $flag ) {
		$GLOBALS['wp_query'] = new WP_Query();
		$GLOBALS['wp_query']->$flag = true;
		$checks[$flag . ' supported'] = htmxpress_mobile_archive_enabled();
		$checks[$flag . ' body class'] = in_array( 'htmxpress-swipe-archive', htmxpress_archive_body_class( array() ), true );
	}
	foreach ( array( 'is_search', 'is_single', 'is_page', 'is_404', 'is_post_type_archive', 'is_tax' ) as $flag ) {
		$GLOBALS['wp_query'] = new WP_Query();
		$GLOBALS['wp_query']->$flag = true;
		$checks[$flag . ' unchanged'] = ! htmxpress_mobile_archive_enabled();
	}
	$GLOBALS['wp_query'] = new WP_Query();
	$GLOBALS['wp_query']->is_home = true;
	$GLOBALS['wp_query']->is_feed = true;
	$checks['feed unchanged'] = ! htmxpress_mobile_archive_enabled();
	$GLOBALS['wp_query']->is_feed = false;
	$GLOBALS['wp_query']->posts = array( (object) array( 'ID' => 91 ), (object) array( 'ID' => 92 ) );
	$GLOBALS['wp_query']->current_post = 0;
	$checks['next anchor uses actual next post'] = '#post-92' === htmxpress_archive_next_anchor();
	$GLOBALS['wp_query']->current_post = 1;
	$checks['last card has no false next anchor'] = '' === htmxpress_archive_next_anchor();
	$enabled = false;
	$checks['disabled class absent'] = ! in_array( 'htmxpress-swipe-archive', htmxpress_archive_body_class( array() ), true );
} finally {
	$GLOBALS['wp_query'] = $saved_query;
	remove_filter( 'theme_mod_htmxpress_mobile_archive', $filter );
}
foreach ( $checks as $name => $pass ) { WP_CLI::log( ( $pass ? 'PASS ' : 'FAIL ' ) . $name ); }
if ( in_array( false, $checks, true ) ) { WP_CLI::error( 'Mobile archive regression failed.' ); }
WP_CLI::success( count( $checks ) . ' mobile archive assertions passed.' );
