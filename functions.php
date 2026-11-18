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

require_once get_template_directory() . '/appearance.php';
require_once get_template_directory() . '/typography.php';
require_once get_template_directory() . '/meta-description.php';
require_once get_template_directory() . '/hero.php';
require_once get_template_directory() . '/footer-options.php';
require_once get_template_directory() . '/archive-layout.php';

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
		add_editor_style( array( 'assets/css/editor-style.css', 'assets/css/hero.css' ) );

		// Add support for standard presentation features.
		add_theme_support(
			'custom-logo',
			array(
				'flex-width'  => true,
				'flex-height' => true,
			)
		);
		add_theme_support(
			'custom-header',
			array(
				'flex-width'  => true,
				'flex-height' => true,
				'width'       => 1600,
				'height'      => 400,
				'header-text' => true,
			)
		);
		add_theme_support(
			'custom-background',
			array(
				'default-color' => '',
			)
		);
		add_theme_support( 'align-wide' );
		add_theme_support( 'wp-block-styles' );

		// Add support for responsive embeds.
		add_theme_support( 'responsive-embeds' );
	}
endif;
add_action( 'after_setup_theme', 'htmxpress_setup' );

if ( ! function_exists( 'htmxpress_widgets_init' ) ) :
	/**
	 * Registers optional footer widget area.
	 *
	 * @since 0.1.5
	 */
	function htmxpress_widgets_init() {
		register_sidebar(
			array(
				'name'          => esc_html__( 'Footer Widgets', 'htmxpress' ),
				'id'            => 'sidebar-1',
				'description'   => esc_html__( 'Optional widget area displayed in the site footer.', 'htmxpress' ),
				'before_widget' => '<section id="%1$s" class="widget %2$s">',
				'after_widget'  => '</section>',
				'before_title'  => '<h2 class="widget-title">',
				'after_title'   => '</h2>',
			)
		);
	}
endif;
add_action( 'widgets_init', 'htmxpress_widgets_init' );

if ( ! function_exists( 'htmxpress_register_block_styles' ) ) :
	/**
	 * Registers lightweight parent block styles using existing theme tokens.
	 *
	 * @since 0.1.5
	 */
	function htmxpress_register_block_styles() {
		if ( ! function_exists( 'register_block_style' ) ) {
			return;
		}

		register_block_style(
			'core/quote',
			array(
				'name'  => 'htmxpress-accent',
				'label' => __( 'Accent Border', 'htmxpress' ),
			)
		);

		register_block_style(
			'core/group',
			array(
				'name'  => 'htmxpress-card',
				'label' => __( 'Card Surface', 'htmxpress' ),
			)
		);
	}
endif;
add_action( 'init', 'htmxpress_register_block_styles' );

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

		// Hero presentation stays build-free and loads before child overrides.
		wp_enqueue_style(
			'htmxpress-hero',
			get_template_directory_uri() . '/assets/css/hero.css',
			array( 'htmxpress-style' ),
			$theme_version
		);

		// Optional archive CSS stays before child overrides and adds no script.
		if ( htmxpress_mobile_archive_enabled() ) {
			wp_enqueue_style(
				'htmxpress-mobile-archive',
				get_template_directory_uri() . '/assets/css/mobile-archive.css',
				array( 'htmxpress-style' ),
				$theme_version
			);
		}

		// Load child CSS after the parent, using its independent release version.
		if ( is_child_theme() ) {
			wp_enqueue_style(
				'htmxpress-child-style',
				get_stylesheet_uri(),
				array( 'htmxpress-style', 'htmxpress-hero' ),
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

		// Primary navigation disclosure; menus remain plain nested lists without it.
		wp_register_script(
			'htmxpress-navigation',
			get_template_directory_uri() . '/assets/js/navigation.js',
			array(),
			$theme_version,
			array(
				'strategy'  => 'defer',
				'in_footer' => true,
			)
		);
		if ( has_nav_menu( 'primary' ) ) {
			wp_enqueue_script( 'htmxpress-navigation' );
		}

		// Header command-palette search (native <dialog>, core REST search endpoint).
		wp_enqueue_script(
			'htmxpress-search',
			get_template_directory_uri() . '/assets/js/search.js',
			array(),
			$theme_version,
			array(
				'strategy'  => 'defer',
				'in_footer' => true,
			)
		);

		if ( is_singular() && comments_open() && get_option( 'thread_comments' ) ) {
			wp_enqueue_script( 'comment-reply' );
		}
	}
endif;
add_action( 'wp_enqueue_scripts', 'htmxpress_scripts' );

if ( ! function_exists( 'htmxpress_js_flag' ) ) :
	/**
	 * Marks the document as JavaScript-capable before first paint.
	 *
	 * Lets the header render in its enhanced layout immediately (no layout shift
	 * when navigation.js/search.js run). If the header was not enhanced by window
	 * load (scripts blocked, failed, or unsupported), the class is removed and the
	 * plain no-JS menu and search form are shown.
	 *
	 * @since 0.1.0
	 */
	function htmxpress_js_flag() {
		wp_print_inline_script_tag(
			"(function(d){var r=d.documentElement;r.classList.add('htmxpress-js');window.addEventListener('load',function(){if(d.querySelector('#site-navigation:not(.is-enhanced),.site-search[data-search-config]:not(.is-enhanced)')){r.classList.remove('htmxpress-js');}});}(document));"
		);
	}
endif;
add_action( 'wp_head', 'htmxpress_js_flag', 1 );

if ( ! function_exists( 'htmxpress_the_posts_pagination' ) ) :
	/**
	 * Prints numbered archive pagination using core paginate_links().
	 *
	 * Core omits the markup when there is only one page, marks the current page
	 * with aria-current="page", and keeps routes and query strings (search terms).
	 * Child themes may override this function or use the core
	 * navigation_markup_template / paginate_links filters.
	 *
	 * @since 0.1.0
	 */
	function htmxpress_the_posts_pagination() {
		$prev_arrow = is_rtl() ? '&rarr;' : '&larr;';
		$next_arrow = is_rtl() ? '&larr;' : '&rarr;';

		the_posts_pagination(
			array(
				'mid_size'           => 1,
				'end_size'           => 1,
				'class'              => 'pagination',
				'screen_reader_text' => __( 'Posts pagination', 'htmxpress' ),
				'aria_label'         => __( 'Posts pagination', 'htmxpress' ),
				'prev_text'          => '<span class="pagination-arrow pagination__arrow" aria-hidden="true">' . $prev_arrow . '</span><span class="pagination-label pagination__label">' . esc_html__( 'Previous', 'htmxpress' ) . '<span class="screen-reader-text"> ' . esc_html__( 'page', 'htmxpress' ) . '</span></span>',
				'next_text'          => '<span class="pagination-label pagination__label">' . esc_html__( 'Next', 'htmxpress' ) . '<span class="screen-reader-text"> ' . esc_html__( 'page', 'htmxpress' ) . '</span></span><span class="pagination-arrow pagination__arrow" aria-hidden="true">' . $next_arrow . '</span>',
				'before_page_number' => '<span class="screen-reader-text">' . esc_html__( 'Page', 'htmxpress' ) . ' </span>',
			)
		);
	}
endif;
