<?php
/**
 * Run with wp eval-file against a disposable WordPress site.
 *
 * @package HTMXPress
 */

if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) {
	exit( "Run using wp eval-file on a disposable WordPress installation.\n" );
}

htmxpress_scripts();
$scripts = wp_scripts();
$engine  = $scripts->registered['htmxpress-anime'] ?? null;
$motion  = $scripts->registered['htmxpress-motion'] ?? null;
$checks  = array(
	'engine registered locally' => $engine && get_template_directory_uri() . '/assets/vendor/animejs/anime-core.min.js' === $engine->src,
	'engine pinned to 4.5.0'    => $engine && '4.5.0' === $engine->ver,
	'initializer enabled'       => wp_script_is( 'htmxpress-motion', 'enqueued' ),
	'engine dependency'         => $motion && array( 'htmxpress-anime' ) === $motion->deps,
	'engine deferred'           => $engine && 'defer' === $scripts->get_data( 'htmxpress-anime', 'strategy' ),
	'initializer deferred'      => $motion && 'defer' === $scripts->get_data( 'htmxpress-motion', 'strategy' ),
	'engine in footer'          => $engine && 1 === $scripts->get_data( 'htmxpress-anime', 'group' ),
	'initializer in footer'     => $motion && 1 === $scripts->get_data( 'htmxpress-motion', 'group' ),
	'no jQuery dependency'      => ! wp_script_is( 'jquery', 'enqueued' ),
);

wp_dequeue_script( 'htmxpress-motion' );
wp_dequeue_script( 'htmxpress-anime' );
add_filter( 'htmxpress_motion_enabled', '__return_false' );
htmxpress_scripts();
$checks['opt-out does not enqueue initializer'] = ! wp_script_is( 'htmxpress-motion', 'enqueued' );
$checks['opt-out does not enqueue engine']      = ! wp_script_is( 'htmxpress-anime', 'enqueued' );
$checks['engine still available to children']   = wp_script_is( 'htmxpress-anime', 'registered' );
remove_filter( 'htmxpress_motion_enabled', '__return_false' );

$failures = 0;
foreach ( $checks as $label => $passed ) {
	WP_CLI::log( ( $passed ? 'PASS ' : 'FAIL ' ) . $label );
	if ( ! $passed ) {
		++$failures;
	}
}
if ( $failures ) {
	WP_CLI::error( sprintf( '%d motion integration assertions failed.', $failures ) );
}
WP_CLI::success( sprintf( '%d motion integration assertions passed.', count( $checks ) ) );
