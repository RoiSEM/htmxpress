<?php
/**
 * Excerpt-first meta description fallback; no stored fields or frontend assets.
 *
 * @package HTMXPress
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Let an installed SEO suite own metadata, including when its description is empty. */
function htmxpress_meta_description_available() {
	$seo_plugin = defined( 'WPSEO_VERSION' ) || defined( 'RANK_MATH_VERSION' ) || defined( 'AIOSEO_VERSION' ) || defined( 'SEOPRESS_VERSION' );
	return ! $seo_plugin && (bool) apply_filters( 'htmxpress_meta_description_enabled', true );
}

/** Read only static text blocks; never resolve reusable patterns or dynamic blocks. */
function htmxpress_meta_description_blocks( $blocks ) {
	$text = '';
	$allowed = array( null, 'core/freeform', 'core/html', 'core/paragraph', 'core/heading', 'core/list', 'core/list-item', 'core/quote', 'core/pullquote', 'core/table', 'core/verse', 'core/preformatted', 'core/group', 'core/columns', 'core/column', 'core/media-text' );
	foreach ( $blocks as $block ) {
		if ( ! in_array( $block['blockName'], $allowed, true ) ) {
			continue;
		}
		$inner_index = 0;
		foreach ( $block['innerContent'] as $html ) {
			$text .= null === $html ? htmxpress_meta_description_blocks( array( $block['innerBlocks'][ $inner_index++ ] ) ) : $html;
		}
		$text .= ' ';
	}
	return $text;
}

/** Extract static readable text without running shortcodes, blocks or content filters. */
function htmxpress_meta_description_text( $text ) {
	$text = has_blocks( (string) $text ) ? htmxpress_meta_description_blocks( parse_blocks( (string) $text ) ) : (string) $text;
	$text = strip_shortcodes( $text );
	// Also omit stale shortcode markup from removed plugins; never execute it.
	if ( preg_match_all( '@\\[([^<>&/\\[\\]\\x00-\\x20=]++)@', $text, $matches ) ) {
		$text = preg_replace_callback( '/' . get_shortcode_regex( array_unique( $matches[1] ) ) . '/s', 'strip_shortcode_tag', $text );
	}
	// Preserve word separation across HTML blocks before stripping markup/scripts.
	$text = preg_replace( '/<\/(?:p|div|section|li|h[1-6]|blockquote)>|<br\s*\/?\s*>/i', ' ', $text );
	$text = wp_strip_all_tags( $text );
	$text = html_entity_decode( $text, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
	$text = wp_strip_all_tags( $text );
	return trim( preg_replace( '/[\s\p{Z}]+/u', ' ', $text ) ?? '' );
}

/** Build a description only for a publicly viewable, unprotected published post. */
function htmxpress_get_meta_description( $post = null ) {
	$post = get_post( $post );
	if ( ! $post || ! htmxpress_meta_description_available() || 'publish' !== $post->post_status || $post->post_password || ! is_post_publicly_viewable( $post ) ) {
		return '';
	}
	$text = htmxpress_meta_description_text( $post->post_excerpt );
	if ( '' === $text ) {
		$text = htmxpress_meta_description_text( $post->post_content );
	}
	/** Filters the fallback text. Return an empty string to omit it for this post. */
	$text = htmxpress_meta_description_text( apply_filters( 'htmxpress_meta_description', $text, $post ) );
	if ( mb_strlen( $text, 'UTF-8' ) > 160 ) {
		$prefix = mb_substr( $text, 0, 159, 'UTF-8' );
		// Do not remove a complete last word when the following character is a space.
		if ( ! preg_match( '/\s/u', mb_substr( $text, 159, 1, 'UTF-8' ) ) && preg_match( '/\s/u', $prefix ) ) {
			$prefix = preg_replace( '/\s+\S*$/u', '', $prefix );
		}
		$text = rtrim( $prefix ) . '…';
	}
	return $text;
}

/** Public singular content and standard archive indexes can receive a fallback description. */
function htmxpress_meta_description_head() {
	if ( is_preview() || is_feed() || is_embed() || is_paged() || get_query_var( 'page' ) > 1 ) {
		return;
	}

	$description = '';
	if ( is_singular() ) {
		$description = htmxpress_get_meta_description( get_queried_object() );
	} else if ( is_home() || is_category() || is_tag() || is_author() || is_date() ) {
		if ( is_home() ) {
			$description = htmxpress_meta_description_text( get_bloginfo( 'description' ) );
		} else if ( is_category() || is_tag() ) {
			$description = htmxpress_meta_description_text( term_description() );
		} else if ( is_author() ) {
			$description = htmxpress_meta_description_text( get_the_author_meta( 'description' ) );
		}
	}

	if ( '' !== $description ) {
		if ( mb_strlen( $description, 'UTF-8' ) > 160 ) {
			$prefix = mb_substr( $description, 0, 159, 'UTF-8' );
			if ( ! preg_match( '/\s/u', mb_substr( $description, 159, 1, 'UTF-8' ) ) && preg_match( '/\s/u', $prefix ) ) {
				$prefix = preg_replace( '/\s+\S*$/u', '', $prefix );
			}
			$description = rtrim( $prefix ) . '…';
		}
		echo '<meta name="description" content="' . esc_attr( $description ) . '" />' . "\n";
	}
}
add_action( 'wp_head', 'htmxpress_meta_description_head', 5 );
