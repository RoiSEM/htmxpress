<?php
/**
 * The header for our theme
 *
 * @package HTMXPress
 * @since 0.1.0
 */

?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<link rel="profile" href="https://gmpg.org/xfn/11">
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<div id="page" class="site">
	<a class="skip-link screen-reader-text" href="#primary">
		<?php esc_html_e( 'Skip to content', 'htmxpress' ); ?>
	</a>

	<header id="masthead" class="site-header" role="banner">
		<div class="site-branding">
			<?php the_custom_logo(); ?>
			<?php
			$htmxpress_header_text_class = display_header_text() ? '' : ' screen-reader-text';
			$htmxpress_header_color      = get_theme_mod( 'header_textcolor' ) ? sanitize_hex_color( '#' . get_header_textcolor() ) : '';
			$htmxpress_header_color_attr = $htmxpress_header_color ? ' style="color: ' . esc_attr( $htmxpress_header_color ) . ';"' : '';
			if ( is_front_page() && is_home() ) :
				?>
				<h1 class="site-title<?php echo esc_attr( $htmxpress_header_text_class ); ?>"><a href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home"<?php echo $htmxpress_header_color_attr; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Sanitized hex and escaped attribute. ?>><?php bloginfo( 'name' ); ?></a></h1>
				<?php
			else :
				?>
				<p class="site-title<?php echo esc_attr( $htmxpress_header_text_class ); ?>"><a href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home"<?php echo $htmxpress_header_color_attr; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Sanitized hex and escaped attribute. ?>><?php bloginfo( 'name' ); ?></a></p>
				<?php
			endif;
			$htmxpress_description = get_bloginfo( 'description', 'display' );
			if ( $htmxpress_description || is_customize_preview() ) :
				?>
				<p class="site-description<?php echo esc_attr( $htmxpress_header_text_class ); ?>"<?php echo $htmxpress_header_color_attr; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Sanitized hex and escaped attribute. ?>><?php echo esc_html( $htmxpress_description ); ?></p>
				<?php
			endif;
			?>
		</div><!-- .site-branding -->

		<?php
		$htmxpress_menu = wp_nav_menu(
			array(
				'theme_location'  => 'primary',
				'menu_id'         => 'primary-menu',
				'container'       => 'div',
				'container_class' => 'menu-panel main-navigation__panel',
				'container_id'    => 'primary-menu-panel',
				'fallback_cb'     => false,
				'echo'            => false,
			)
		);
		// Skip an empty landmark when no menu is assigned or the menu has no items.
		if ( $htmxpress_menu && false !== strpos( $htmxpress_menu, '<li' ) ) :
			?>
		<nav id="site-navigation" class="main-navigation" role="navigation" aria-label="<?php esc_attr_e( 'Primary Menu', 'htmxpress' ); ?>"
			data-menu-label="<?php echo esc_attr_x( 'Menu', 'mobile navigation button', 'htmxpress' ); ?>"
			data-submenu-label="<?php /* translators: %s: Parent menu item label. */ echo esc_attr__( '%s submenu', 'htmxpress' ); ?>">
			<?php echo $htmxpress_menu; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by wp_nav_menu(). ?>
		</nav><!-- #site-navigation -->
			<?php
		endif;
		?>

		<?php
		// Header search: a real search form (works without JavaScript). search.js
		// moves it into a native <dialog> command palette when supported.
		$htmxpress_search_types = array();
		foreach ( get_post_types( array( 'public' => true ), 'objects' ) as $htmxpress_type ) {
			$htmxpress_search_types[ $htmxpress_type->name ] = $htmxpress_type->labels->singular_name;
		}
		$htmxpress_search_config = array(
			'restUrl' => rest_url( 'wp/v2/search' ),
			'homeUrl' => home_url( '/' ),
			'types'   => $htmxpress_search_types,
			'labels'  => array(
				'open'     => __( 'Search', 'htmxpress' ),
				/* translators: %s: Keyboard shortcut, e.g. ⌘K or Ctrl+K. */
				'tooltip'  => __( 'Search (%s)', 'htmxpress' ),
				'dialog'   => __( 'Search this site', 'htmxpress' ),
				'close'    => __( 'Close', 'htmxpress' ),
				'results'  => __( 'Results', 'htmxpress' ),
				/* translators: %d: Minimum number of characters. */
				'minChars' => __( 'Type at least %d characters to see suggestions.', 'htmxpress' ),
				'loading'  => __( 'Searching…', 'htmxpress' ),
				/* translators: %d: Number of suggestions shown. */
				'count'    => __( 'Suggestions: %d. Use the up and down arrow keys to choose.', 'htmxpress' ),
				/* translators: %s: Search query. */
				'empty'    => __( 'No quick matches for “%s”.', 'htmxpress' ),
				'error'    => __( 'Quick search is unavailable. Press Enter for full results.', 'htmxpress' ),
				/* translators: %s: Search query. */
				'viewAll'  => __( 'View all results for “%s”', 'htmxpress' ),
				'term'     => __( 'Item', 'htmxpress' ),
			),
		);
		?>
		<div class="site-search" data-search-config="<?php echo esc_attr( wp_json_encode( $htmxpress_search_config ) ); ?>">
			<?php get_search_form(); ?>
		</div>
		<?php htmxpress_appearance_control(); ?>
		<?php if ( has_header_image() ) : ?>
			<div class="site-header__media">
				<?php the_header_image_tag(); ?>
			</div>
		<?php endif; ?>
	</header><!-- #masthead -->

	<main id="primary" class="site-main" tabindex="-1">
