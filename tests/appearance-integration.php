<?php
/** CLI-only, reversible appearance integration acceptance. */
if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) { exit; }
if ( ! function_exists( 'htmxpress_customize_appearance' ) ) {
	WP_CLI::error( 'Appearance Customizer registration is missing.' );
}
require_once ABSPATH . WPINC . '/class-wp-customize-manager.php';
$manager = new WP_Customize_Manager();
htmxpress_customize_appearance( $manager );
$before = get_theme_mods();
global $results;
$results = array();
function appearance_check( $label, $passed ) {
	global $results;
	$results[ $label ] = (bool) $passed;
	WP_CLI::log( ( $passed ? 'PASS ' : 'FAIL ' ) . $label );
}
try {
	appearance_check( 'default control registered', (bool) $manager->get_control( 'htmxpress_appearance_default' ) );
	appearance_check( 'visitor switching control registered', (bool) $manager->get_control( 'htmxpress_appearance_switching' ) );
	appearance_check( 'invalid appearance falls back to system', 'system' === htmxpress_sanitize_appearance( 'bad-value' ) );
	appearance_check( 'checkbox false is respected', false === htmxpress_sanitize_switching( '0' ) );
	foreach ( htmxpress_appearance_palette() as $token => $definition ) {
		foreach ( array( 'light', 'dark' ) as $mode ) {
			$id = 'htmxpress_' . $mode . '_' . str_replace( '-', '_', $token );
			$setting = $manager->get_setting( $id );
			appearance_check( $id . ' color control and sanitizer', $setting && $manager->get_control( $id ) instanceof WP_Customize_Color_Control && null === $setting->sanitize( '</style><script>alert(1)</script>' ) );
		}
	}
	set_theme_mod( 'htmxpress_dark_background', '#142536' );
	appearance_check( 'saved color emits a public primitive', str_contains( htmxpress_appearance_css(), '--htmxpress-dark-background:#142536;' ) );
	set_theme_mod( 'htmxpress_dark_background', '</style><script>alert(1)</script>' );
	appearance_check( 'invalid saved colors never reach CSS', ! str_contains( htmxpress_appearance_css(), '<script>' ) );
	set_theme_mod( 'htmxpress_appearance_switching', false );
	set_theme_mod( 'htmxpress_appearance_default', 'dark' );
	ob_start(); htmxpress_appearance_control(); $control = ob_get_clean();
	appearance_check( 'disabled switching removes visitor control', '' === $control );
	appearance_check( 'owner default rendered without JS', str_contains( htmxpress_appearance_attributes( '' ), 'data-htmxpress-appearance="dark"' ) );
} finally {
	if ( false === $before ) { remove_theme_mods(); } else { update_option( 'theme_mods_' . get_option( 'stylesheet' ), $before ); }
	appearance_check( 'settings restored exactly', $before === get_theme_mods() );
}
if ( in_array( false, $results, true ) ) { WP_CLI::error( 'Appearance integration failed.' ); }
WP_CLI::success( count( $results ) . ' appearance assertions passed.' );
