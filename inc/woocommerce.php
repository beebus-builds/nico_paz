<?php

if (!defined('ABSPATH')) exit;

function nicopaz_woocommerce_cart_count()
{
    $count = WC()->cart ? WC()->cart->get_cart_contents_count() : 0;
    return $count;
}

function nicopaz_cart_icon()
{
    $count = nicopaz_woocommerce_cart_count();
?>
    <a href="<?php echo esc_url(wc_get_cart_url()); ?>" class="cart-icon-wrap relative p-2 text-nico-dark dark:text-gray-100 hover:text-celeste dark:hover:text-white transition-colors" aria-label="<?php esc_attr_e('View cart', 'nicopaz'); ?>">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
        <?php if ($count > 0) : ?>
            <span class="absolute -top-1 -right-1 bg-nico-dark dark:bg-white text-white dark:text-nico-dark text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center" id="nicopaz-cart-count">
                <?php echo esc_html($count); ?>
            </span>
        <?php endif; ?>
    </a>
<?php
}

add_filter('woocommerce_add_to_cart_fragments', 'nicopaz_cart_fragment');
function nicopaz_cart_fragment($fragments)
{
    ob_start();
    nicopaz_cart_icon();
    $fragments['.cart-icon-wrap'] = ob_get_clean();
    return $fragments;
}

function nicopaz_ajax_cart_count()
{
    if (class_exists('WooCommerce')) {
        wp_send_json(['count' => WC()->cart ? WC()->cart->get_cart_contents_count() : 0]);
    }
    wp_send_json(['count' => 0]);
}
add_action('wp_ajax_nicopaz_cart_count', 'nicopaz_ajax_cart_count');
add_action('wp_ajax_nopriv_nicopaz_cart_count', 'nicopaz_ajax_cart_count');

add_filter('woocommerce_output_related_products_args', function ($args) {
    $args['posts_per_page'] = 4;
    $args['columns']        = 4;
    return $args;
});
