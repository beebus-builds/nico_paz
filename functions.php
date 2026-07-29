<?php

define('NICOPAZ_VERSION', '1.0.0');

require_once get_template_directory() . '/inc/class-nav-walker.php';
require_once get_template_directory() . '/inc/setup.php';
require_once get_template_directory() . '/inc/assets.php';
require_once get_template_directory() . '/inc/seo.php';
require_once get_template_directory() . '/inc/widgets.php';
require_once get_template_directory() . '/inc/helpers.php';

if (class_exists('WooCommerce')) {
    require_once get_template_directory() . '/inc/woocommerce.php';
}
