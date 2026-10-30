<?php
/**
 * Close the main landmark and render the site footer.
 *
 * @package HTMXPress
 */

?>
	</main>
	<footer id="colophon" class="site-footer">
		<a href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home"><?php bloginfo( 'name' ); ?></a>
	</footer>
</div>
<?php wp_footer(); ?>
</body>
</html>
