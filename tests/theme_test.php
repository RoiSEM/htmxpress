<?php
/**
 * HTMXPress Parent Theme Phase 1 Tests
 * TDD Test Suite verifying theme structure, installability, naming conventions, and syntax.
 */

if ( PHP_SAPI !== 'cli' ) {
    http_response_code( 403 );
    exit;
}

class HTMXPress_Theme_Test {
    private $theme_dir;
    private $failures = 0;
    private $passes = 0;

    public function __construct() {
        $this->theme_dir = dirname(__DIR__);
    }

    public function run() {
        echo "Running HTMXPress Phase 1 Theme Tests...\n\n";

        $this->test_required_files_exist();
        $this->test_style_css_metadata();
        $this->test_functions_php_syntax_and_conventions();
        $this->test_template_files_syntax_and_apis();

        echo "\n----------------------------------------\n";
        echo "Tests Passed: {$this->passes}\n";
        echo "Tests Failed: {$this->failures}\n";

        if ($this->failures > 0) {
            exit(1);
        } else {
            echo "ALL TESTS PASSED SUCCESSFULLY!\n";
            exit(0);
        }
    }

    private function assert($condition, $message) {
        if ($condition) {
            $this->passes++;
            echo "  [PASS] {$message}\n";
        } else {
            $this->failures++;
            echo "  [FAIL] {$message}\n";
        }
    }

    public function test_required_files_exist() {
        echo "Testing required theme files existence...\n";
        $required = [
            'style.css',
            'index.php',
            'header.php',
            'footer.php',
            'single.php',
            'page.php',
            'archive.php',
            'search.php',
            'searchform.php',
            '404.php',
            'comments.php',
            'functions.php',
            'theme.json',
            'assets/css/editor-style.css',
            'template-parts/content.php',
            'LICENSE',
            'CHANGELOG.md',
            'README.md'
        ];

        foreach ($required as $file) {
            $path = $this->theme_dir . '/' . $file;
            $this->assert(file_exists($path), "File exists: {$file}");
        }
    }

    public function test_style_css_metadata() {
        echo "\nTesting style.css metadata...\n";
        $style_path = $this->theme_dir . '/style.css';
        if (!file_exists($style_path)) {
            $this->assert(false, "style.css exists for metadata check");
            return;
        }

        $content = file_get_contents($style_path);
        $this->assert(strpos($content, 'Theme Name:') !== false, "style.css contains Theme Name");
        $this->assert(strpos($content, 'Text Domain: htmxpress') !== false, "style.css contains Text Domain: htmxpress");
        $this->assert(strpos($content, 'Version: 0.1.1') !== false, "style.css contains checkpoint Version: 0.1.1");
        $this->assert(strpos($content, 'License: GNU General Public License') !== false, "style.css contains License");
    }

    public function test_functions_php_syntax_and_conventions() {
        echo "\nTesting functions.php syntax and conventions...\n";
        $func_path = $this->theme_dir . '/functions.php';
        if (!file_exists($func_path)) {
            $this->assert(false, "functions.php exists");
            return;
        }

        // Check PHP syntax via linter command
        $output = [];
        $return_var = 0;
        exec(escapeshellarg(PHP_BINARY) . " -l " . escapeshellarg($func_path), $output, $return_var);
        $this->assert($return_var === 0, "functions.php has valid PHP syntax");

        $content = file_get_contents($func_path);
        $this->assert(strpos($content, 'htmxpress_') !== false, "functions.php uses htmxpress_ prefix");
        $this->assert(strpos($content, 'htmxpress') !== false, "functions.php uses htmxpress textdomain");
        $this->assert(strpos($content, 'get_template_directory_uri()') !== false, "functions.php uses get_template_directory_uri()");
    }

    public function test_template_files_syntax_and_apis() {
        echo "\nTesting template files syntax and required WordPress APIs...\n";
        $php_files = glob($this->theme_dir . '/*.php');
        $part_files = glob($this->theme_dir . '/template-parts/*.php');
        $all_php = array_merge($php_files, $part_files);

        foreach ($all_php as $file) {
            $rel = str_replace($this->theme_dir . '/', '', $file);
            
            // Check PHP syntax
            $output = [];
            $ret = 0;
            exec(escapeshellarg(PHP_BINARY) . " -l " . escapeshellarg($file), $output, $ret);
            $this->assert($ret === 0, "Syntax valid: {$rel}");

            $code = file_get_contents($file);
            // Check essential WP hooks / functions where appropriate
            if ($rel === 'header.php') {
                $this->assert(strpos($code, 'wp_head()') !== false, "header.php calls wp_head()");
                $this->assert(strpos($code, 'wp_body_open()') !== false, "header.php calls wp_body_open()");
            }
            if ($rel === 'footer.php') {
                $this->assert(strpos($code, 'wp_footer()') !== false, "footer.php calls wp_footer()");
            }
            if ($rel === 'comments.php') {
                $this->assert(strpos($code, 'post_password_required') !== false, "comments.php checks post_password_required");
            }
        }
    }
}

$test = new HTMXPress_Theme_Test();
$test->run();
