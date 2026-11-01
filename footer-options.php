<?php
/** Footer presentation settings and menu location. @package HTMXPress */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/** Separate, optional one-level footer navigation. */
function htmxpress_register_footer_menu() {
	register_nav_menu( 'footer', __( 'Footer Menu', 'htmxpress' ) );
}
add_action( 'after_setup_theme', 'htmxpress_register_footer_menu' );

/** Plain-text footer description, defaulting to the native site tagline. */
function htmxpress_footer_description() {
	if ( ! get_theme_mod( 'htmxpress_footer_description_visible', true ) ) { return ''; }
	$text = get_theme_mod( 'htmxpress_footer_description', '' );
	return sanitize_textarea_field( '' !== $text ? $text : get_bloginfo( 'description' ) );
}

/** Copyright is editable text; blank means current year and site name. */
function htmxpress_footer_copyright() {
	$text = sanitize_text_field( get_theme_mod( 'htmxpress_footer_copyright', '' ) );
	return '' !== $text ? $text : sprintf( '© %s %s', wp_date( 'Y' ), get_bloginfo( 'name' ) );
}

/** Keep editable presentation under the standard Customizer. */
function htmxpress_customize_footer( $wp_customize ) {
	$wp_customize->add_section( 'htmxpress_footer', array(
		'title' => __( 'Footer', 'htmxpress' ),
		'description' => __( 'Footer identity and text. Assign optional links to Footer Menu in Menus. The privacy link uses WordPress Privacy settings and appears only for a published privacy page.', 'htmxpress' ),
		'priority' => 50,
	) );
	foreach ( array(
		'htmxpress_footer_description_visible' => array( 'label' => __( 'Show footer description', 'htmxpress' ), 'default' => true ),
		'htmxpress_footer_logo' => array( 'label' => __( 'Show the site logo in the footer', 'htmxpress' ), 'default' => false ),
	) as $id => $option ) {
		$wp_customize->add_setting( $id, array( 'type' => 'theme_mod', 'default' => $option['default'], 'transport' => 'refresh', 'sanitize_callback' => 'htmxpress_sanitize_switching' ) );
		$wp_customize->add_control( $id, array( 'type' => 'checkbox', 'section' => 'htmxpress_footer', 'label' => $option['label'] ) );
	}
	foreach ( array(
		'htmxpress_footer_description' => array( 'label' => __( 'Short description', 'htmxpress' ), 'type' => 'textarea', 'sanitize' => 'sanitize_textarea_field', 'help' => __( 'Leave blank to use the site tagline. Uncheck Show footer description to hide it.', 'htmxpress' ) ),
		'htmxpress_footer_copyright' => array( 'label' => __( 'Copyright text', 'htmxpress' ), 'type' => 'text', 'sanitize' => 'sanitize_text_field', 'help' => __( 'Leave blank for the current year and site name. Plain text only.', 'htmxpress' ) ),
	) as $id => $option ) {
		$wp_customize->add_setting( $id, array( 'type' => 'theme_mod', 'default' => '', 'transport' => 'refresh', 'sanitize_callback' => $option['sanitize'] ) );
		$wp_customize->add_control( $id, array( 'type' => $option['type'], 'section' => 'htmxpress_footer', 'label' => $option['label'], 'description' => $option['help'] ) );
	}
}
add_action( 'customize_register', 'htmxpress_customize_footer' );
