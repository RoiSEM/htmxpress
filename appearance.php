<?php
/**
 * Appearance state and shared palette settings.
 *
 * @package HTMXPress
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Palette definitions shared by Customizer controls and child-theme filters. */
function htmxpress_appearance_palette() {
	return apply_filters( 'htmxpress_appearance_palette', array(
		'background'     => array( 'label' => __( 'Page background', 'htmxpress' ), 'light' => '#ffffff', 'dark' => '#101820' ),
		'surface'        => array( 'label' => __( 'Surface and field background', 'htmxpress' ), 'light' => '#ffffff', 'dark' => '#18232e' ),
		'text'           => array( 'label' => __( 'Primary text', 'htmxpress' ), 'light' => '#0b1c30', 'dark' => '#edf2f7' ),
		'secondary'      => array( 'label' => __( 'Secondary text', 'htmxpress' ), 'light' => '#3d4657', 'dark' => '#d0d9e4' ),
		'muted'          => array( 'label' => __( 'Muted text', 'htmxpress' ), 'light' => '#5d6677', 'dark' => '#aab8c8' ),
		'link'           => array( 'label' => __( 'Links', 'htmxpress' ), 'light' => '#075a9c', 'dark' => '#8bc9ff' ),
		'accent'         => array( 'label' => __( 'Buttons and focus indicators', 'htmxpress' ), 'light' => '#1e3a8a', 'dark' => '#a8c7ff' ),
		'on-accent'      => array( 'label' => __( 'Button text', 'htmxpress' ), 'light' => '#ffffff', 'dark' => '#101820' ),
		'highlight'      => array( 'label' => __( 'Current item indicator', 'htmxpress' ), 'light' => '#006a61', 'dark' => '#77d8c5' ),
		'wash'           => array( 'label' => __( 'Hover background', 'htmxpress' ), 'light' => '#f4f6fb', 'dark' => '#223140' ),
		'highlight-wash' => array( 'label' => __( 'Selected search result background', 'htmxpress' ), 'light' => '#eef6f5', 'dark' => '#203a39' ),
		'border'         => array( 'label' => __( 'Dividers', 'htmxpress' ), 'light' => '#e4e8f0', 'dark' => '#3b4c5f' ),
		'border-strong'  => array( 'label' => __( 'Control borders', 'htmxpress' ), 'light' => '#cfd6e3', 'dark' => '#73879c' ),
	) );
}

/** Strictly sanitize checkbox values instead of trusting string truthiness. */
function htmxpress_sanitize_switching( $value ) {
	return in_array( $value, array( true, 1, '1' ), true );
}

/** Register owner controls; refresh previews exercise the actual server output. */
function htmxpress_customize_appearance( $wp_customize ) {
	$wp_customize->add_panel( 'htmxpress_appearance', array(
		'title' => __( 'Appearance and colors', 'htmxpress' ),
		'description' => __( 'Set the default mode and separate light/dark palettes. Check text and button contrast after changing colors. Authored block colors are preserved.', 'htmxpress' ),
		'priority' => 40,
	) );
	$wp_customize->add_section( 'htmxpress_appearance_settings', array(
		'title' => __( 'Appearance behavior', 'htmxpress' ), 'panel' => 'htmxpress_appearance',
	) );
	$wp_customize->add_setting( 'htmxpress_appearance_default', array(
		'type' => 'theme_mod', 'default' => 'system', 'transport' => 'refresh', 'sanitize_callback' => 'htmxpress_sanitize_appearance',
	) );
	$wp_customize->add_control( 'htmxpress_appearance_default', array(
		'type' => 'select', 'section' => 'htmxpress_appearance_settings', 'label' => __( 'Default appearance', 'htmxpress' ),
		'choices' => array( 'system' => __( 'System', 'htmxpress' ), 'light' => __( 'Light', 'htmxpress' ), 'dark' => __( 'Dark', 'htmxpress' ) ),
	) );
	$wp_customize->add_setting( 'htmxpress_appearance_switching', array(
		'type' => 'theme_mod', 'default' => true, 'transport' => 'refresh', 'sanitize_callback' => 'htmxpress_sanitize_switching',
	) );
	$wp_customize->add_control( 'htmxpress_appearance_switching', array(
		'type' => 'checkbox', 'section' => 'htmxpress_appearance_settings', 'label' => __( 'Allow visitors to switch appearance', 'htmxpress' ),
		'description' => __( 'When disabled, saved visitor preferences are ignored and the site uses the default appearance.', 'htmxpress' ),
	) );
	foreach ( array( 'light' => __( 'Light palette', 'htmxpress' ), 'dark' => __( 'Dark palette', 'htmxpress' ) ) as $mode => $title ) {
		$section = 'htmxpress_palette_' . $mode;
		$wp_customize->add_section( $section, array( 'title' => $title, 'panel' => 'htmxpress_appearance' ) );
		foreach ( htmxpress_appearance_palette() as $token => $definition ) {
			$id = 'htmxpress_' . $mode . '_' . str_replace( '-', '_', $token );
			$wp_customize->add_setting( $id, array(
				'type' => 'theme_mod', 'default' => '', 'transport' => 'refresh', 'sanitize_callback' => 'sanitize_hex_color',
			) );
			$wp_customize->add_control( new WP_Customize_Color_Control( $wp_customize, $id, array(
				'label' => $definition['label'], 'section' => $section,
				'description' => __( 'Leave empty to inherit the theme or child-theme color.', 'htmxpress' ),
			) ) );
		}
	}
}
add_action( 'customize_register', 'htmxpress_customize_appearance' );

/** Emit only valid color primitives; blank values leave child CSS in control. */
function htmxpress_appearance_css() {
	$declarations = '';
	foreach ( htmxpress_appearance_palette() as $token => $definition ) {
		if ( ! preg_match( '/^[a-z][a-z0-9-]*$/D', $token ) ) {
			continue;
		}
		foreach ( array( 'light', 'dark' ) as $mode ) {
			$id = 'htmxpress_' . $mode . '_' . str_replace( '-', '_', $token );
			$color = sanitize_hex_color( get_theme_mod( $id, '' ) );
			if ( $color ) {
				$declarations .= '--htmxpress-' . $mode . '-' . $token . ':' . $color . ';';
			}
		}
	}
	return $declarations ? ':root{' . $declarations . '}' : '';
}

/** Saved owner colors follow the active stylesheet, overriding child defaults. */
function htmxpress_appearance_styles() {
	$css = htmxpress_appearance_css();
	if ( $css ) {
		wp_add_inline_style( is_child_theme() ? 'htmxpress-child-style' : 'htmxpress-style', $css );
	}
}
add_action( 'wp_enqueue_scripts', 'htmxpress_appearance_styles', 20 );

/** Sanitize the public appearance preference. */
function htmxpress_sanitize_appearance( $value ) {
	return in_array( $value, array( 'light', 'dark', 'system' ), true ) ? $value : 'system';
}

/** Whether visitors can override the owner's default. */
function htmxpress_appearance_switching_enabled() {
	return (bool) get_theme_mod( 'htmxpress_appearance_switching', true );
}

/** Server-render the default so fixed modes also work without JavaScript. */
function htmxpress_appearance_attributes( $attributes ) {
	return $attributes . ' data-htmxpress-appearance="' . esc_attr( htmxpress_sanitize_appearance( get_theme_mod( 'htmxpress_appearance_default', 'system' ) ) ) . '" data-htmxpress-switching="' . ( htmxpress_appearance_switching_enabled() ? 'true' : 'false' ) . '"';
}
add_filter( 'language_attributes', 'htmxpress_appearance_attributes' );

/** Fast inline script in <head> eliminates wrong-color theme flash before body paint. */
function htmxpress_appearance_head_script() {
	?>
	<script>
	(function(){try{var r=document.documentElement,k='htmxpress-appearance',d=r.getAttribute('data-htmxpress-appearance')||'system',s=localStorage.getItem(k);if(r.getAttribute('data-htmxpress-switching')==='true'&&(s==='light'||s==='dark'||s==='system')){r.setAttribute('data-htmxpress-appearance',s);}}catch(e){}})();
	</script>
	<?php
}
add_action( 'wp_head', 'htmxpress_appearance_head_script', 1 );

/** Deferred interactive controls script for switching panel. */
function htmxpress_appearance_scripts() {
	wp_enqueue_script( 'htmxpress-appearance', get_template_directory_uri() . '/assets/js/appearance.js', array(), wp_get_theme( get_template() )->get( 'Version' ), array( 'strategy' => 'defer', 'in_footer' => true ) );
}
add_action( 'wp_enqueue_scripts', 'htmxpress_appearance_scripts' );

/** Small local outline icons, decorative inside named controls. */
function htmxpress_appearance_icon( $mode ) {
	$paths = array(
		'light' => '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
		'dark' => '<path d="M20.5 13A8.5 8.5 0 0 1 11 3.5 8.5 8.5 0 1 0 20.5 13Z"/>',
		'system' => '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
	);
	echo '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' . ( $paths[ $mode ] ?? $paths['system'] ) . '</svg>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Static local SVG only.
}

/** Output icon disclosure with a hidden native preference state adapter. */
function htmxpress_appearance_control() {
	if ( ! htmxpress_appearance_switching_enabled() ) {
		return;
	}
	?>
	<div class="appearance-switcher">
		<label class="appearance-switcher__label screen-reader-text" for="htmxpress-appearance"><?php esc_html_e( 'Appearance', 'htmxpress' ); ?></label>
		<select class="appearance-switcher__control" id="htmxpress-appearance" hidden>
			<option value="system"><?php esc_html_e( 'System', 'htmxpress' ); ?></option>
			<option value="light"><?php esc_html_e( 'Light', 'htmxpress' ); ?></option>
			<option value="dark"><?php esc_html_e( 'Dark', 'htmxpress' ); ?></option>
		</select>
		<button class="appearance-switcher__toggle" type="button" aria-label="<?php esc_attr_e( 'Change appearance', 'htmxpress' ); ?>" aria-expanded="false" aria-controls="htmxpress-appearance-panel" title="<?php esc_attr_e( 'Appearance', 'htmxpress' ); ?>" hidden>
			<?php foreach ( array( 'light', 'dark', 'system' ) as $mode ) : ?>
				<span class="appearance-switcher__icon" data-appearance-icon="<?php echo esc_attr( $mode ); ?>" aria-hidden="true"><?php htmxpress_appearance_icon( $mode ); ?></span>
			<?php endforeach; ?>
		</button>
		<div class="appearance-switcher__panel" id="htmxpress-appearance-panel" role="group" aria-label="<?php esc_attr_e( 'Appearance options', 'htmxpress' ); ?>" hidden>
			<?php foreach ( array( 'light' => __( 'Light', 'htmxpress' ), 'dark' => __( 'Dark', 'htmxpress' ), 'system' => __( 'System', 'htmxpress' ) ) as $mode => $label ) : ?>
				<button class="appearance-switcher__option" type="button" data-appearance-value="<?php echo esc_attr( $mode ); ?>" aria-pressed="false"><?php htmxpress_appearance_icon( $mode ); ?><span><?php echo esc_html( $label ); ?></span></button>
			<?php endforeach; ?>
		</div>
	</div>
	<?php
}
