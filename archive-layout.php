<?php
/** Optional, native mobile blog/archive presentation. @package HTMXPress */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/** Keep ordinary archives as the default and leave search/singular/CPT views alone. */
function htmxpress_mobile_archive_enabled() {
	return ! is_admin() && ! is_feed() && ! is_embed()
		&& (bool) get_theme_mod( 'htmxpress_mobile_archive', false )
		&& ( is_home() || is_category() || is_tag() || is_author() || is_date() );
}

/** Scope presentation to eligible front-end document requests. */
function htmxpress_archive_body_class( $classes ) {
	if ( htmxpress_mobile_archive_enabled() ) {
		$classes[] = 'htmxpress-swipe-archive';
	}
	return $classes;
}
add_filter( 'body_class', 'htmxpress_archive_body_class' );

/** Native fragment navigation within this real, paginated query only. */
function htmxpress_archive_next_anchor() {
	global $wp_query;
	if ( ! htmxpress_mobile_archive_enabled() ) { return ''; }
	$next = $wp_query->current_post + 1;
	if ( isset( $wp_query->posts[ $next ]->ID ) ) {
		return '#post-' . absint( $wp_query->posts[ $next ]->ID );
	}
	return '';
}

/** The owner can try the mobile layout without replacing the theme templates. */
function htmxpress_customize_archive( $wp_customize ) {
	$wp_customize->add_section( 'htmxpress_archives', array(
		'title'       => __( 'Archives', 'htmxpress' ),
		'description' => __( 'Presentation for the blog and standard category, tag, author and date archives. Article links and numbered pagination stay native.', 'htmxpress' ),
		'priority'    => 45,
	) );
	$wp_customize->add_setting( 'htmxpress_mobile_archive', array(
		'type'              => 'theme_mod',
		'default'           => false,
		'transport'         => 'refresh',
		'sanitize_callback' => 'htmxpress_sanitize_switching',
	) );
	$wp_customize->add_control( 'htmxpress_mobile_archive', array(
		'type'        => 'checkbox',
		'section'     => 'htmxpress_archives',
		'label'       => __( 'Use swipe-style post previews on mobile', 'htmxpress' ),
		'description' => __( 'At widths up to 48rem, previews fill at least one screen and gently snap while scrolling. Long text remains readable. Desktop layouts are unchanged. Reduced-motion preferences disable snapping.', 'htmxpress' ),
	) );
}
add_action( 'customize_register', 'htmxpress_customize_archive' );
