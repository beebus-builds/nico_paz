<?php

if (!defined('ABSPATH')) exit;

if (!function_exists('nicopaz_setup')) :
    function nicopaz_setup()
    {
        load_theme_textdomain('nicopaz', get_template_directory() . '/languages');

        add_theme_support('title-tag');
        add_theme_support('post-thumbnails');
        add_theme_support('custom-logo', [
            'height'      => 80,
            'width'       => 200,
            'flex-height' => true,
            'flex-width'  => true,
        ]);
        add_theme_support('html5', [
            'search-form',
            'comment-form',
            'comment-list',
            'gallery',
            'caption',
            'style',
            'script',
        ]);
        add_theme_support('align-wide');
        add_theme_support('responsive-embeds');
        add_theme_support('customize-selective-refresh-widgets');
        add_theme_support('automatic-feed-links');

        register_nav_menus([
            'primary' => __('Main Menu', 'nicopaz'),
            'footer'  => __('Footer Menu', 'nicopaz'),
            'social'  => __('Social Links', 'nicopaz'),
        ]);

        add_theme_support('woocommerce');
        add_theme_support('wc-product-gallery-zoom');
        add_theme_support('wc-product-gallery-lightbox');
        add_theme_support('wc-product-gallery-slider');

        add_image_size('nicopaz-hero', 1920, 1080, true);
        add_image_size('nicopaz-product', 600, 750, true);
        add_image_size('nicopaz-gallery', 800, 600, true);
    }
endif;
add_action('after_setup_theme', 'nicopaz_setup');

function nicopaz_content_width()
{
    $GLOBALS['content_width'] = apply_filters('nicopaz_content_width', 1280);
}
add_action('after_setup_theme', 'nicopaz_content_width', 0);

function nicopaz_custom_logo_output($html)
{
    if (empty($html)) {
        $html = sprintf(
            '<a href="%1$s" class="custom-logo-link font-heading text-2xl font-black text-nico-dark dark:text-white" rel="home">%2$s</a>',
            esc_url(home_url('/')),
            __('NICO PAZ', 'nicopaz')
        );
    }
    return $html;
}
add_filter('get_custom_logo', 'nicopaz_custom_logo_output');

function nicopaz_body_classes($classes)
{
    if (is_singular()) {
        $classes[] = 'singular';
    }
    if (is_active_sidebar('sidebar-1')) {
        $classes[] = 'has-sidebar';
    }
    return $classes;
}
add_filter('body_class', 'nicopaz_body_classes');
