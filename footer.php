<?php
/** Close the main landmark and render the optional footer content. @package HTMXPress */
?>
	</main>
	<footer id="colophon" class="site-footer">
		<div class="site-footer__inner">
			<div class="site-footer__top">
				<div class="site-footer__identity">
					<?php if ( get_theme_mod( 'htmxpress_footer_logo', false ) && has_custom_logo() ) : ?>
						<div class="site-footer__logo"><?php the_custom_logo(); ?></div>
					<?php endif; ?>
					<a class="site-footer__name" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home"><?php echo esc_html( get_bloginfo( 'name' ) ); ?></a>
					<?php $htmxpress_footer_description = htmxpress_footer_description(); ?>
					<?php if ( '' !== $htmxpress_footer_description ) : ?>
						<p class="site-footer__description"><?php echo esc_html( $htmxpress_footer_description ); ?></p>
					<?php endif; ?>
				</div>
				<?php
				$htmxpress_footer_menu = wp_nav_menu( array(
					'theme_location' => 'footer',
					'container' => false,
					'menu_class' => 'site-footer__menu',
					'menu_id' => 'footer-menu',
					'fallback_cb' => false,
					'depth' => 1,
					'echo' => false,
				) );
				if ( $htmxpress_footer_menu && str_contains( $htmxpress_footer_menu, '<li' ) ) :
					?>
					<nav class="site-footer__navigation" aria-label="<?php esc_attr_e( 'Footer', 'htmxpress' ); ?>">
						<?php echo $htmxpress_footer_menu; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped by wp_nav_menu(). ?>
					</nav>
				<?php endif; ?>
			</div>
			<?php if ( is_active_sidebar( 'sidebar-1' ) ) : ?>
				<aside class="site-footer__widgets" aria-label="<?php esc_attr_e( 'Footer Widgets', 'htmxpress' ); ?>">
					<?php dynamic_sidebar( 'sidebar-1' ); ?>
				</aside>
			<?php endif; ?>
			<div class="site-footer__bottom">
				<p class="site-footer__copyright"><?php echo esc_html( htmxpress_footer_copyright() ); ?></p>
				<?php if ( get_privacy_policy_url() ) : ?>
					<a class="site-footer__privacy" href="<?php echo esc_url( get_privacy_policy_url() ); ?>"><?php esc_html_e( 'Privacy policy', 'htmxpress' ); ?></a>
				<?php endif; ?>
			</div>
		</div>
	</footer>
</div>
<?php wp_footer(); ?>
</body>
</html>
