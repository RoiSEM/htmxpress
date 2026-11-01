<?php
/**
 * Render a post in singular and listing contexts.
 *
 * @package HTMXPress
 */

?>
<article id="post-<?php the_ID(); ?>" <?php post_class( htmxpress_mobile_archive_enabled() ? 'archive-card' : '' ); ?>>
	<header class="entry-header">
		<?php
		if ( is_singular() ) {
			the_title( '<h1 class="entry-title">', '</h1>' );
		} else {
			the_title( '<h2 class="entry-title"><a href="' . esc_url( get_permalink() ) . '" rel="bookmark">', '</a></h2>' );
		}
		?>
		<p class="entry-meta"><time datetime="<?php echo esc_attr( get_the_date( DATE_W3C ) ); ?>"><?php echo esc_html( get_the_date() ); ?></time></p>
	</header>

	<?php if ( has_post_thumbnail() && ! post_password_required() ) : ?>
		<div class="post-thumbnail"><?php the_post_thumbnail( 'large' ); ?></div>
	<?php endif; ?>

	<div class="entry-content">
		<?php
		if ( is_singular() ) {
			the_content();
			wp_link_pages(
				array(
					'before' => '<nav class="page-links" aria-label="' . esc_attr__( 'Post pages', 'htmxpress' ) . '">',
					'after'  => '</nav>',
				)
			);
		} else {
			the_excerpt();
		}
		?>
	</div>

	<?php if ( 'post' === get_post_type() ) : ?>
		<footer class="entry-footer">
			<?php
			$htmxpress_categories = get_the_category_list( esc_html__( ', ', 'htmxpress' ) );
			if ( $htmxpress_categories ) {
				/* translators: %s: Linked category names. */
				printf( '<span class="cat-links">' . esc_html__( 'Posted in %s', 'htmxpress' ) . '</span>', wp_kses_post( $htmxpress_categories ) );
			}
			$htmxpress_tags = get_the_tag_list( '', esc_html__( ', ', 'htmxpress' ) );
			if ( $htmxpress_tags ) {
				/* translators: %s: Linked tag names. */
				printf( '<span class="tags-links">' . esc_html__( 'Tagged %s', 'htmxpress' ) . '</span>', wp_kses_post( $htmxpress_tags ) );
			}
			?>
		</footer>
	<?php endif; ?>
	<?php if ( htmxpress_mobile_archive_enabled() ) : ?>
		<p class="archive-card__actions">
			<a class="archive-card__read" href="<?php the_permalink(); ?>"><?php esc_html_e( 'Read article', 'htmxpress' ); ?> <span aria-hidden="true">→</span><span class="screen-reader-text">: <?php echo esc_html( get_the_title() ); ?></span></a>
			<?php $htmxpress_next_anchor = htmxpress_archive_next_anchor(); ?>
			<?php if ( $htmxpress_next_anchor ) : ?>
				<a class="archive-card__next" href="<?php echo esc_url( $htmxpress_next_anchor ); ?>"><?php esc_html_e( 'Next post', 'htmxpress' ); ?> <span aria-hidden="true">↓</span></a>
			<?php endif; ?>
		</p>
	<?php endif; ?>
</article>
