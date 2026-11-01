<?php
/**
 * Template Name: Hero page
 * Template Post Type: page
 *
 * Lets an authored H1 replace the automatic title; keeps a normal title otherwise.
 * @package HTMXPress
 */
get_header();
while ( have_posts() ) :
	the_post();
	get_template_part( 'template-parts/content', 'hero' );
	if ( comments_open() || get_comments_number() ) {
		comments_template();
	}
endwhile;
get_footer();
