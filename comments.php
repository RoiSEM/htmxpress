<?php
/**
 * Render comments and the native WordPress comment form.
 *
 * @package HTMXPress
 */

if ( post_password_required() ) {
	return;
}

?>
<section id="comments" class="comments-area" aria-label="<?php esc_attr_e( 'Comments', 'htmxpress' ); ?>">
	<?php if ( have_comments() ) : ?>
		<h2 class="comments-title">
			<?php
			$htmxpress_comment_count = get_comments_number();
			printf(
				/* translators: %s: Number of comments. */
				esc_html( _n( '%s comment', '%s comments', $htmxpress_comment_count, 'htmxpress' ) ),
				esc_html( number_format_i18n( $htmxpress_comment_count ) )
			);
			?>
		</h2>
		<ol class="comment-list">
			<?php
			wp_list_comments(
				array(
					'style'      => 'ol',
					'short_ping' => true,
				)
			);
			?>
		</ol>
		<?php the_comments_navigation(); ?>
		<?php if ( ! comments_open() ) : ?>
			<p><?php esc_html_e( 'Comments are closed.', 'htmxpress' ); ?></p>
		<?php endif; ?>
	<?php endif; ?>
	<?php
	comment_form(
		array(
			'title_reply_before' => '<h2 id="reply-title" class="comment-reply-title">',
			'title_reply_after'  => '</h2>',
		)
	);
	?>
</section>
