<?php
/**
 * HTMXPress functions and definitions
 *
 * @package HTMXPress
 * @since 0.1.0
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'htmxpress_setup' ) ) :
	/**
	 * Sets up theme defaults and registers support for various WordPress features.
	 */
	function htmxpress_setup() {
		// Add default posts and comments RSS feed links to head.
		add_theme_support( 'automatic-feed-links' );

		// Let WordPress manage the document title.
		add_theme_support( 'title-tag' );

		// Enable support for Post Thumbnails on posts and pages.
		add_theme_support( 'post-thumbnails' );

		// This theme uses wp_nav_menu() in one location.
		register_nav_menus(
			array(
				'primary' => esc_html__( 'Primary Menu', 'htmxpress' ),
			)
		);

		// Switch default core markup for search form, comment form, and comments to output valid HTML5.
		add_theme_support(
			'html5',
			array(
				'search-form',
				'comment-form',
				'comment-list',
				'gallery',
				'caption',
				'style',
				'script',
			)
		);

		// Add support for editor styles.
		add_theme_support( 'editor-styles' );
		add_editor_style( 'assets/css/editor-style.css' );

		// Add support for standard presentation features.
		add_theme_support(
			'custom-logo',
			array(
				'flex-width'  => true,
				'flex-height' => true,
			)
		);
		add_theme_support( 'align-wide' );
		add_theme_support( 'wp-block-styles' );

		// Add support for responsive embeds.
		add_theme_support( 'responsive-embeds' );
	}
endif;
add_action( 'after_setup_theme', 'htmxpress_setup' );

if ( ! function_exists( 'htmxpress_scripts' ) ) :
	/**
	 * Enqueues scripts and styles.
	 */
	function htmxpress_scripts() {
		$theme_version = wp_get_theme( get_template() )->get( 'Version' );
		if ( ! $theme_version ) {
			$theme_version = '0.1.0';
		}

		// Always load the parent stylesheet with the parent release version.
		wp_enqueue_style(
			'htmxpress-style',
			get_template_directory_uri() . '/style.css',
			array(),
			$theme_version
		);

		// Load child CSS after the parent, using its independent release version.
		if ( is_child_theme() ) {
			wp_enqueue_style(
				'htmxpress-child-style',
				get_stylesheet_uri(),
				array( 'htmxpress-style' ),
				wp_get_theme()->get( 'Version' )
			);
		}

		// Registration alone makes the core available without downloading it.
		wp_register_script(
			'htmxpress-anime',
			get_template_directory_uri() . '/assets/vendor/animejs/anime-core.min.js',
			array(),
			'4.5.0',
			array(
				'strategy'  => 'defer',
				'in_footer' => true,
			)
		);
		wp_register_script(
			'htmxpress-motion',
			get_template_directory_uri() . '/assets/js/motion.js',
			array( 'htmxpress-anime' ),
			$theme_version,
			array(
				'strategy'  => 'defer',
				'in_footer' => true,
			)
		);

		/**
		 * Filters whether to load the parent's default motion.
		 *
		 * The registered Anime.js core remains available to child themes.
		 *
		 * @param bool $enabled Whether parent motion is enabled. Default true.
		 */
		if ( apply_filters( 'htmxpress_motion_enabled', true ) ) {
			wp_enqueue_script( 'htmxpress-motion' );
		}

		if ( is_singular() && comments_open() && get_option( 'thread_comments' ) ) {
			wp_enqueue_script( 'comment-reply' );
		}
	}
endif;
add_action( 'wp_enqueue_scripts', 'htmxpress_scripts' );
