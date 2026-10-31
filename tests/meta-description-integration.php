<?php
/** CLI-only metadata acceptance; test objects/queries only, no DB writes. */
if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) { exit; }
if ( ! function_exists( 'htmxpress_get_meta_description' ) ) { WP_CLI::error( 'Description helper missing.' ); }
$checks = array();
$post = new WP_Post( (object) array( 'ID' => 987654321, 'filter' => 'raw', 'post_type' => 'page', 'post_status' => 'publish', 'post_password' => '', 'post_excerpt' => 'A hand-written excerpt.', 'post_content' => '<p>Fallback content.</p>' ) );
$checks['manual excerpt takes precedence'] = 'A hand-written excerpt.' === htmxpress_get_meta_description( $post );
$post->post_excerpt = '';
$checks['plain content fallback'] = 'Fallback content.' === htmxpress_get_meta_description( $post );
$post->post_content = '<!-- wp:paragraph --><p>First <strong>sentence</strong>.</p><!-- /wp:paragraph --><!-- wp:paragraph --><p>Second &amp; final sentence.</p><!-- /wp:paragraph -->';
$checks['blocks and entities become readable text'] = 'First sentence. Second & final sentence.' === htmxpress_get_meta_description( $post );
$rendered = false;
$render_probe = static function ( $html ) use ( &$rendered ) { $rendered = true; return $html; };
add_filter( 'render_block', $render_probe );
htmxpress_get_meta_description( $post );
remove_filter( 'render_block', $render_probe );
$checks['block content never rendered for metadata'] = ! $rendered;
$post->post_content = '<p>Before.</p><script>secretScript()</script><style>.secret{color:red}</style><p>After.</p>';
$checks['script and style text removed'] = 'Before. After.' === htmxpress_get_meta_description( $post );
add_shortcode( 'description_test', static function () { return 'PRIVATE_DYNAMIC_VALUE'; } );
$post->post_content = '<p>Public summary.</p>[description_test]Private text[/description_test]';
$checks['shortcodes not executed or exposed'] = 'Public summary.' === htmxpress_get_meta_description( $post );
remove_shortcode( 'description_test' );
$post->post_content = '<p>Public summary.</p>[removed_plugin]Old private shortcode text[/removed_plugin]';
$checks['unregistered shortcode syntax is omitted'] = 'Public summary.' === htmxpress_get_meta_description( $post );
$post->post_content = '<p>Public summary.</p>';
$post->post_excerpt = '<b> </b>';
$checks['empty cleaned excerpt falls back'] = 'Public summary.' !== htmxpress_get_meta_description( $post ) ? false : true;
$post->post_excerpt = '';
$post->post_content = str_repeat( 'Useful readable content ', 30 );
$text = htmxpress_get_meta_description( $post );
$checks['long text trimmed with ellipsis at word boundary'] = mb_strlen( $text ) <= 160 && str_ends_with( $text, '…' ) && ! str_ends_with( $text, 'conten…' );
$post->post_content = str_repeat( '日本語の説明', 40 );
$checks['Unicode remains valid and bounded'] = 1 === preg_match( '//u', htmxpress_get_meta_description( $post ) ) && mb_strlen( htmxpress_get_meta_description( $post ) ) <= 160;
$post->post_password = 'protected';
$checks['password protected never exposed'] = '' === htmxpress_get_meta_description( $post );
$post->post_password = '';
foreach ( array( 'private', 'draft', 'future', 'trash' ) as $status ) { $post->post_status = $status; $checks[$status . ' omitted'] = '' === htmxpress_get_meta_description( $post ); }
$post->post_status = 'publish'; $post->post_content = '';
$checks['empty content omitted'] = '' === htmxpress_get_meta_description( $post );
$post->post_content = '<p>Public text.</p>';
add_filter( 'htmxpress_meta_description_enabled', '__return_false' );
$checks['opt-out disables helper'] = '' === htmxpress_get_meta_description( $post );
remove_filter( 'htmxpress_meta_description_enabled', '__return_false' );
$override = static function () { return 'Child override.'; };
add_filter( 'htmxpress_meta_description', $override );
$checks['child override supported'] = 'Child override.' === htmxpress_get_meta_description( $post );
$post->post_password = 'protected';
$checks['override cannot expose protected post'] = '' === htmxpress_get_meta_description( $post );
remove_filter( 'htmxpress_meta_description', $override );
foreach ( $checks as $label => $passed ) { WP_CLI::log( ( $passed ? 'PASS ' : 'FAIL ' ) . $label ); }
if ( in_array( false, $checks, true ) ) { WP_CLI::error( 'Description assertions failed.' ); }
WP_CLI::success( count( $checks ) . ' description assertions passed.' );
