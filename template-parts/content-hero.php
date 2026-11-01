<?php
/** Hero page content. Preserve the standard title for protected/no-H1 pages. @package HTMXPress */
if ( post_password_required() || ! htmxpress_content_has_h1( get_the_content( null, false ) ) ) {
	get_template_part( 'template-parts/content', 'page' );
	return;
}
?>
<article id="post-<?php the_ID(); ?>" <?php post_class(); ?>>
	<div class="entry-content">
		<?php
		the_content();
		wp_link_pages(
			array(
				'before' => '<div class="page-links">' . esc_html__( 'Pages:', 'htmxpress' ),
				'after' => '</div>',
			)
		);
		?>
	</div>
</article>
