<?php

if (!defined('ABSPATH')) exit;

function nicopaz_widgets_init()
{
    register_sidebar([
        'name'          => __('Sidebar', 'nicopaz'),
        'id'            => 'sidebar-1',
        'description'   => __('Add widgets here.', 'nicopaz'),
        'before_widget' => '<section id="%1$s" class="widget %2$s bg-white dark:bg-gray-950 rounded-xl p-6 border border-gray-100 dark:border-gray-800 mb-6">',
        'after_widget'  => '</section>',
        'before_title'  => '<h3 class="widget-title font-heading text-lg font-bold mb-4">',
        'after_title'   => '</h3>',
    ]);

    register_sidebar([
        'name'          => __('Footer Widgets', 'nicopaz'),
        'id'            => 'footer-widgets',
        'description'   => __('Add footer widgets here.', 'nicopaz'),
        'before_widget' => '<div id="%1$s" class="widget %2$s">',
        'after_widget'  => '</div>',
        'before_title'  => '<h4 class="font-heading text-lg font-bold mb-4 text-nico-dark dark:text-white">',
        'after_title'   => '</h4>',
    ]);

    if (class_exists('WooCommerce')) {
        register_sidebar([
            'name'          => __('Shop Sidebar', 'nicopaz'),
            'id'            => 'shop-sidebar',
            'description'   => __('Add widgets to the shop archive pages.', 'nicopaz'),
            'before_widget' => '<div id="%1$s" class="widget %2$s bg-white dark:bg-gray-950 rounded-xl p-5 border border-gray-100 dark:border-gray-800 mb-4">',
            'after_widget'  => '</div>',
            'before_title'  => '<h3 class="font-heading text-base font-bold mb-3">',
            'after_title'   => '</h3>',
        ]);
    }
}
add_action('widgets_init', 'nicopaz_widgets_init');
