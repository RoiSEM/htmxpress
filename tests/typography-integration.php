<?php
/** CLI-only typography settings integration; restores the original theme mods. */
if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) { exit; }
if ( ! function_exists( 'htmxpress_customize_typography' ) ) {
	WP_CLI::error( 'Typography Customizer registration is missing.' );
}
require_once ABSPATH . WPINC . '/class-wp-customize-manager.php';
$manager = new WP_Customize_Manager();
htmxpress_customize_typography( $manager );
$before = get_theme_mods();
$checks = array();
try {
	foreach ( array( 'body', 'heading', 'navigation' ) as $role ) {
		$id = 'htmxpress_font_' . $role;
		$setting = $manager->get_setting( $id );
		$control = $manager->get_control( $id );
		$checks[ $role . ' registered as a family select' ] = $setting && $control && 'select' === $control->type;
		$checks[ $role . ' default inherits child theme' ] = $setting && '' === $setting->default && isset( $control->choices[''] );
		$checks[ $role . ' setting rejects CSS injection' ] = $setting && '' === $setting->sanitize( 'serif;}</style><script>alert(1)</script>' );
		$checks[ $role . ' setting accepts allowed family' ] = $setting && 'serif' === $setting->sanitize( 'serif' );
		set_theme_mod( $id, 'serif' );
		$checks[ $role . ' selected family emits its token' ] = str_contains( htmxpress_typography_css(), '--htmxpress-font-' . $role . ':Georgia,' );
		set_theme_mod( $id, '' );
	}
	$checks['editor hooks are registered'] = false !== has_filter( 'block_editor_settings_all', 'htmxpress_typography_editor_settings' ) && false !== has_filter( 'tiny_mce_before_init', 'htmxpress_typography_classic_editor' );
	if ( function_exists( 'htmxpress_typography_editor_settings' ) ) {
		set_theme_mod( 'htmxpress_font_body', 'serif' );
		$settings = htmxpress_typography_editor_settings( array( 'styles' => array( array( 'css' => '.keep{color:inherit}' ) ), 'keep' => true ) );
		$checks['editor retains existing settings and styles'] = true === $settings['keep'] && '.keep{color:inherit}' === $settings['styles'][0]['css'];
		$checks['block editor receives selected body font'] = str_contains( $settings['styles'][1]['css'], '--htmxpress-font-body:Georgia,' );
		$classic = htmxpress_typography_classic_editor( array( 'content_style' => '.keep{color:inherit}' ) );
		$checks['classic editor receives selected font and keeps styles'] = str_contains( $classic['content_style'], '.keep{color:inherit}' ) && str_contains( $classic['content_style'], '--htmxpress-font-body:Georgia,' );
		set_theme_mod( 'htmxpress_font_body', '' );
	}
	$checks['blank selections emit no overriding CSS'] = '' === htmxpress_typography_css();
	foreach ( array( '</style><script>alert(1)</script>', array( 'serif' ), 123, null, 'unknown' ) as $invalid ) {
		$checks['invalid value rejected: ' . wp_json_encode( $invalid )] = '' === htmxpress_sanitize_font( $invalid );
	}
	set_theme_mod( 'htmxpress_font_body', 'serif; color:red' );
	$checks['invalid stored settings never reach CSS'] = '' === htmxpress_typography_css();
} finally {
	if ( false === $before ) { remove_theme_mods(); } else { update_option( 'theme_mods_' . get_option( 'stylesheet' ), $before ); }
	$checks['settings restored exactly'] = $before === get_theme_mods();
}
foreach ( $checks as $label => $passed ) { WP_CLI::log( ( $passed ? 'PASS ' : 'FAIL ' ) . $label ); }
if ( in_array( false, $checks, true ) ) { WP_CLI::error( 'Typography integration failed.' ); }
WP_CLI::success( count( $checks ) . ' typography assertions passed.' );
