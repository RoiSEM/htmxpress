<?php
/** CLI-only footer control checks with restored theme mods. */
if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) { exit; }
require_once ABSPATH . WPINC . '/class-wp-customize-manager.php';
$before = get_theme_mods(); $checks = array();
$manager = new WP_Customize_Manager();
htmxpress_customize_footer( $manager );
try {
	$checks['footer menu registered'] = isset( get_registered_nav_menus()['footer'] );
	foreach ( array( 'htmxpress_footer_description_visible', 'htmxpress_footer_logo', 'htmxpress_footer_description', 'htmxpress_footer_copyright' ) as $id ) {
		$checks[$id . ' registered'] = (bool) $manager->get_setting( $id ) && (bool) $manager->get_control( $id );
	}
	set_theme_mod( 'htmxpress_footer_copyright', '' );
	$checks['default copyright uses current year and site name'] = '© ' . wp_date( 'Y' ) . ' ' . get_bloginfo( 'name' ) === htmxpress_footer_copyright();
	set_theme_mod( 'htmxpress_footer_copyright', '<b>Custom ownership</b>' );
	$checks['custom copyright is plain text'] = 'Custom ownership' === htmxpress_footer_copyright();
	set_theme_mod( 'htmxpress_footer_description_visible', true );
	set_theme_mod( 'htmxpress_footer_description', '' );
	$checks['blank description inherits tagline'] = sanitize_textarea_field( get_bloginfo( 'description' ) ) === htmxpress_footer_description();
	set_theme_mod( 'htmxpress_footer_description', 'A short introduction.' );
	$checks['owner description overrides tagline'] = 'A short introduction.' === htmxpress_footer_description();
	set_theme_mod( 'htmxpress_footer_description_visible', false );
	$checks['owner can hide description'] = '' === htmxpress_footer_description();
	$checks['checkbox sanitizes false'] = false === $manager->get_setting( 'htmxpress_footer_logo' )->sanitize( '0' );
	$checks['description control strips scripts'] = 'Text' === $manager->get_setting( 'htmxpress_footer_description' )->sanitize( '<script>alert(1)</script>Text' );
} finally {
	if ( false === $before ) { remove_theme_mods(); } else { update_option( 'theme_mods_' . get_option( 'stylesheet' ), $before ); }
	$checks['original settings restored'] = $before === get_theme_mods();
}
foreach ( $checks as $name => $ok ) { WP_CLI::log( ( $ok ? 'PASS ' : 'FAIL ' ) . $name ); }
if ( in_array( false, $checks, true ) ) { WP_CLI::error( 'Footer checks failed.' ); }
WP_CLI::success( count( $checks ) . ' footer assertions passed.' );
