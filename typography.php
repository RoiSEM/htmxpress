<?php
/**
 * Shared typography settings. Font files and external requests are not required.
 *
 * @package HTMXPress
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Explicit local/system stacks: settings store IDs, never raw CSS. */
function htmxpress_font_stacks() {
	return array(
		'system-sans' => array( 'label' => __( 'System sans-serif', 'htmxpress' ), 'stack' => 'system-ui, sans-serif' ),
		'humanist-sans' => array( 'label' => __( 'Humanist sans-serif (Avenir / Segoe UI)', 'htmxpress' ), 'stack' => '"Avenir Next", Avenir, "Segoe UI", "Helvetica Neue", system-ui, sans-serif' ),
		'classic-sans' => array( 'label' => __( 'Classic sans-serif (Arial)', 'htmxpress' ), 'stack' => 'Arial, "Helvetica Neue", Helvetica, sans-serif' ),
		'serif' => array( 'label' => __( 'Serif (Georgia)', 'htmxpress' ), 'stack' => 'Georgia, "Times New Roman", serif' ),
		'monospace' => array( 'label' => __( 'Monospace', 'htmxpress' ), 'stack' => 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' ),
	);
}

/** Reject unknown IDs and all raw family/CSS values. */
function htmxpress_sanitize_font( $value ) {
	return is_string( $value ) && isset( htmxpress_font_stacks()[ $value ] ) ? $value : '';
}

/** Size controls use a 16px reference and emit browser-relative rem values. */
function htmxpress_font_size_options() {
	return array(
		'body' => array( 'label' => __( 'Body text size (px)', 'htmxpress' ), 'min' => 12, 'max' => 32 ),
		'h1' => array( 'label' => __( 'H1 heading size (px)', 'htmxpress' ), 'min' => 12, 'max' => 96 ),
		'h2' => array( 'label' => __( 'H2 heading size (px)', 'htmxpress' ), 'min' => 12, 'max' => 96 ),
		'h3' => array( 'label' => __( 'H3 heading size (px)', 'htmxpress' ), 'min' => 12, 'max' => 96 ),
		'h4' => array( 'label' => __( 'H4 heading size (px)', 'htmxpress' ), 'min' => 12, 'max' => 96 ),
		'h5' => array( 'label' => __( 'H5 heading size (px)', 'htmxpress' ), 'min' => 12, 'max' => 96 ),
		'h6' => array( 'label' => __( 'H6 heading size (px)', 'htmxpress' ), 'min' => 12, 'max' => 96 ),
	);
}

/** Blank/invalid values inherit; accept only whole numbers within role bounds. */
function htmxpress_sanitize_font_size( $value, $setting ) {
	$id = is_object( $setting ) ? $setting->id : $setting;
	if ( ! is_string( $id ) ) {
		return '';
	}
	$role = str_starts_with( $id, 'htmxpress_font_size_' ) ? substr( $id, strlen( 'htmxpress_font_size_' ) ) : $id;
	$options = htmxpress_font_size_options();
	if ( ! isset( $options[ $role ] ) || ( ! is_int( $value ) && ( ! is_string( $value ) || ! preg_match( '/^[0-9]+$/D', $value ) ) ) ) {
		return '';
	}
	$size = (int) $value;
	return $size >= $options[ $role ]['min'] && $size <= $options[ $role ]['max'] ? $size : '';
}

/** Register independent owner controls without taking over authored block fonts. */
function htmxpress_customize_typography( $wp_customize ) {
	$wp_customize->add_section( 'htmxpress_typography', array(
		'title' => __( 'Typography', 'htmxpress' ),
		'description' => __( 'Choose separate body, heading and navigation/interface fonts. These system/local stacks do not download fonts; availability varies by device. Inherit keeps parent or child-theme defaults. Authored block font choices are preserved.', 'htmxpress' ),
		'priority' => 45,
	) );
	$choices = array( '' => __( 'Inherit theme / child-theme default', 'htmxpress' ) );
	foreach ( htmxpress_font_stacks() as $id => $font ) {
		$choices[ $id ] = $font['label'];
	}
	$roles = array(
		'body' => __( 'Body font', 'htmxpress' ),
		'heading' => __( 'Heading font', 'htmxpress' ),
		'navigation' => __( 'Navigation and interface font', 'htmxpress' ),
	);
	foreach ( $roles as $role => $label ) {
		$id = 'htmxpress_font_' . $role;
		$wp_customize->add_setting( $id, array(
			'type' => 'theme_mod',
			'default' => '',
			'transport' => 'refresh',
			'sanitize_callback' => 'htmxpress_sanitize_font',
		) );
		$wp_customize->add_control( $id, array(
			'type' => 'select',
			'section' => 'htmxpress_typography',
			'label' => $label,
			'choices' => $choices,
		) );
	}
	foreach ( htmxpress_font_size_options() as $role => $option ) {
		$id = 'htmxpress_font_size_' . $role;
		$wp_customize->add_setting( $id, array(
			'type' => 'theme_mod',
			'default' => '',
			'transport' => 'refresh',
			'sanitize_callback' => 'htmxpress_sanitize_font_size',
		) );
		$wp_customize->add_control( $id, array(
			'type' => 'number',
			'section' => 'htmxpress_typography',
			'label' => $option['label'],
			'description' => __( 'Leave blank to inherit. Whole pixels at a 16px reference, output as relative rem units. Content headings only; branding and navigation keep their component sizes. Authored block sizes are preserved.', 'htmxpress' ),
			'input_attrs' => array( 'min' => $option['min'], 'max' => $option['max'], 'step' => 1, 'placeholder' => __( 'Inherit', 'htmxpress' ) ),
		) );
	}
}
add_action( 'customize_register', 'htmxpress_customize_typography' );

/** Only explicitly selected owner values override parent/child defaults. */
function htmxpress_typography_css() {
	$declarations = '';
	$stacks = htmxpress_font_stacks();
	foreach ( array( 'body', 'heading', 'navigation' ) as $role ) {
		$id = htmxpress_sanitize_font( get_theme_mod( 'htmxpress_font_' . $role, '' ) );
		if ( $id ) {
			$declarations .= '--htmxpress-font-' . $role . ':' . $stacks[ $id ]['stack'] . ';';
		}
	}
	foreach ( htmxpress_font_size_options() as $role => $option ) {
		$size = htmxpress_sanitize_font_size( get_theme_mod( 'htmxpress_font_size_' . $role, '' ), $role );
		if ( '' !== $size ) {
			$rem = rtrim( rtrim( sprintf( '%.4F', $size / 16 ), '0' ), '.' );
			$declarations .= '--htmxpress-font-size-' . $role . ':' . $rem . 'rem;';
			if ( 'h1' === $role ) {
				$declarations .= '--htmxpress-hero-title-size:' . $rem . 'rem;';
			}
		}
	}
	return $declarations ? ':root{' . $declarations . '}' : '';
}

/** Owner values follow the active stylesheet, including child palettes/fonts. */
function htmxpress_typography_styles() {
	$css = htmxpress_typography_css();
	if ( $css ) {
		wp_add_inline_style( is_child_theme() ? 'htmxpress-child-style' : 'htmxpress-style', $css );
	}
}
add_action( 'wp_enqueue_scripts', 'htmxpress_typography_styles', 20 );

/** Editor-only defaults and the same validated owner values as the frontend. */
function htmxpress_typography_editor_css() {
	$stacks = htmxpress_font_stacks();
	$authored = ':not(:where([class*="-font-family"],[class*="-font-family"] *,[style*="font-family"],[style*="font-family"] *))';
	$authored_sizes = ':not(:where([class*="-font-size"],[class*="-font-size"] *,[style*="font-size" i],[style*="font-size" i]:not(html):not(body) *))';
	$size_css = '';
	foreach ( array( 'h1' => '2em', 'h2' => '1.5em', 'h3' => '1.17em', 'h4' => '1em', 'h5' => '0.83em', 'h6' => '0.67em' ) as $tag => $fallback ) {
		$size_css .= ':where(' . $tag . ')' . $authored_sizes . '{font-size:var(--htmxpress-font-size-' . $tag . ',' . $fallback . ');}';
	}
	return ':where(:root){--htmxpress-font-body:' . $stacks['system-sans']['stack'] . ';--htmxpress-font-heading:var(--htmxpress-font-body);--htmxpress-font-navigation:' . $stacks['humanist-sans']['stack'] . ';}'
		. htmxpress_typography_css()
		. 'body{font-family:var(--htmxpress-font-body);font-size:var(--htmxpress-font-size-body,1rem);}'
		. $size_css
		. ':where(h1,h2,h3,h4,h5,h6)' . $authored . '{font-family:var(--htmxpress-font-heading);}'
		. ':where(.wp-block-navigation,.wp-block-query-pagination)' . $authored . '{font-family:var(--htmxpress-font-navigation);}';
}

/** WordPress scopes these styles to the block editor content, not admin chrome. */
function htmxpress_typography_editor_settings( $settings ) {
	$settings['styles'][] = array( 'css' => htmxpress_typography_editor_css() );
	return $settings;
}
add_filter( 'block_editor_settings_all', 'htmxpress_typography_editor_settings', 20 );

/** Preserve existing TinyMCE content styles and apply fonts inside its document. */
function htmxpress_typography_classic_editor( $settings ) {
	$settings['content_style'] = ( $settings['content_style'] ?? '' ) . "\n" . htmxpress_typography_editor_css();
	return $settings;
}
add_filter( 'tiny_mce_before_init', 'htmxpress_typography_classic_editor', 20 );
