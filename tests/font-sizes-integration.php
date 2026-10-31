<?php
/** CLI-only font-size control acceptance; never run against production. */
if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) { exit; }
require_once ABSPATH . WPINC . '/class-wp-customize-manager.php';
$manager = new WP_Customize_Manager();
htmxpress_customize_typography( $manager );
$before = get_theme_mods();
$checks = array();
try {
	foreach ( array( 'body', 'heading', 'navigation' ) as $role ) { remove_theme_mod( 'htmxpress_font_' . $role ); }
	foreach ( htmxpress_font_size_options() as $role => $option ) { remove_theme_mod( 'htmxpress_font_size_' . $role ); }
	foreach ( htmxpress_font_size_options() as $role => $option ) {
		$id = 'htmxpress_font_size_' . $role;
		$setting = $manager->get_setting( $id );
		$control = $manager->get_control( $id );
		$checks[ $role . ' has a numeric Customizer control' ] = $setting && $control && 'number' === $control->type;
		$checks[ $role . ' defaults to inheritance' ] = $setting && '' === $setting->default;
		$checks[ $role . ' exposes valid limits and step' ] = $control && $option['min'] === $control->input_attrs['min'] && $option['max'] === $control->input_attrs['max'] && 1 === $control->input_attrs['step'];
		$checks[ $role . ' validates a numeric selection' ] = $setting && 20 === $setting->sanitize( '20' );
		$checks[ $role . ' resets to inheritance' ] = $setting && '' === $setting->sanitize( '' );
		foreach ( array( true, false, array( 20 ), null, '20px', '1rem', '20.5', '1e2', '-1', '0', '9999999999999999999999', '20;}</style><script>alert(1)</script>' ) as $invalid ) {
			$checks[ $role . ' rejects ' . wp_json_encode( $invalid ) ] = '' === htmxpress_sanitize_font_size( $invalid, $role );
		}
		$checks[ $role . ' lower bound accepted' ] = $option['min'] === htmxpress_sanitize_font_size( $option['min'], $role );
		$checks[ $role . ' upper bound accepted' ] = $option['max'] === htmxpress_sanitize_font_size( $option['max'], $role );
		$checks[ $role . ' out-of-range rejected' ] = '' === htmxpress_sanitize_font_size( $option['max'] + 1, $role );
		set_theme_mod( $id, 20 );
		$checks[ $role . ' emits rem token' ] = str_contains( htmxpress_typography_css(), '--htmxpress-font-size-' . $role . ':1.25rem;' );
		remove_theme_mod( $id );
	}
	$checks['blank controls emit no overriding CSS'] = '' === htmxpress_typography_css();
	$checks['navigation size is not added'] = null === $manager->get_setting( 'htmxpress_font_size_navigation' );
	set_theme_mod( 'htmxpress_font_size_body', '</style><script>bad()</script>' );
	$checks['invalid stored sizes never reach CSS'] = '' === htmxpress_typography_css();
} finally {
	if ( false === $before ) { remove_theme_mods(); } else { update_option( 'theme_mods_' . get_option( 'stylesheet' ), $before ); }
	$checks['settings restored exactly'] = $before === get_theme_mods();
}
$failed = array_keys( array_filter( $checks, static function ( $passed ) { return ! $passed; } ) );
foreach ( $failed as $label ) { WP_CLI::log( 'FAIL ' . $label ); }
if ( $failed ) { WP_CLI::error( count( $failed ) . ' font-size assertions failed.' ); }
WP_CLI::success( count( $checks ) . ' font-size assertions passed.' );
