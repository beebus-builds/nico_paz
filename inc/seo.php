<?php

if (!defined('ABSPATH')) exit;

function nicopaz_og_tags()
{
    if (is_admin()) return;

    $og_image = get_template_directory_uri() . '/assets/images/og-image.svg';
    $site_name = get_bloginfo('name');
    $description = get_bloginfo('description');
    $url = is_singular() ? get_permalink() : home_url('/');
    $title = is_singular() ? get_the_title() : $site_name;

    if (is_singular() && has_excerpt()) {
        $description = wp_strip_all_tags(get_the_excerpt());
    }

    echo '<meta property="og:type" content="' . (is_singular() ? 'article' : 'website') . '">' . "\n";
    echo '<meta property="og:title" content="' . esc_attr($title) . '">' . "\n";
    echo '<meta property="og:description" content="' . esc_attr($description ?: 'Official site of Nico Paz #10 — Argentine midfielder.') . '">' . "\n";
    echo '<meta property="og:url" content="' . esc_url($url) . '">' . "\n";
    echo '<meta property="og:site_name" content="' . esc_attr($site_name) . '">' . "\n";
    echo '<meta property="og:image" content="' . esc_url($og_image) . '">' . "\n";
    echo '<meta property="og:image:width" content="1200">' . "\n";
    echo '<meta property="og:image:height" content="630">' . "\n";

    echo '<meta name="twitter:card" content="summary_large_image">' . "\n";
    echo '<meta name="twitter:title" content="' . esc_attr($title) . '">' . "\n";
    echo '<meta name="twitter:description" content="' . esc_attr($description ?: 'Official site of Nico Paz #10 — Argentine midfielder.') . '">' . "\n";
    echo '<meta name="twitter:image" content="' . esc_url($og_image) . '">' . "\n";
    echo '<meta name="theme-color" content="#75AADB">' . "\n";
    echo '<meta name="description" content="' . esc_attr($description ?: 'Official site of Nico Paz #10 — Argentine midfielder.') . '">' . "\n";
}
add_action('wp_head', 'nicopaz_og_tags', 5);

function nicopaz_schema_markup()
{
    if (is_admin()) return;

    $site_name = get_bloginfo('name');
    $site_url  = home_url('/');
    $site_desc = get_bloginfo('description') ?: 'Official site of Nico Paz #10 — Argentine midfielder.';
    $logo_url  = get_template_directory_uri() . '/assets/images/og-image.svg';

    $schema = [
        '@context'    => 'https://schema.org',
        '@graph'      => [
            [
                '@type'       => 'WebSite',
                '@id'         => $site_url . '#website',
                'url'         => $site_url,
                'name'        => $site_name,
                'description' => $site_desc,
                'publisher'   => ['@id' => $site_url . '#person'],
                'inLanguage'  => get_bloginfo('language'),
            ],
            [
                '@type'       => 'Person',
                '@id'         => $site_url . '#person',
                'name'        => 'Nico Paz',
                'alternateName' => 'Nicolás Paz Martínez',
                'description' => 'Argentine professional footballer. Midfielder. Number 10.',
                'url'         => $site_url,
                'image'       => $logo_url,
                'logo'        => $logo_url,
                'jobTitle'    => 'Professional Footballer',
                'nationality' => [
                    '@type' => 'Country',
                    'name'  => 'Argentina',
                ],
                'memberOf'    => [
                    '@type'      => 'SportsTeam',
                    'name'       => 'Como 1907',
                    'sport'      => 'Football',
                ],
                'knowsAbout'  => ['Football', 'Soccer', 'Midfield play', 'Argentina National Team'],
                'sameAs'      => [
                    'https://en.wikipedia.org/wiki/Nico_Paz',
                    'https://www.instagram.com/nicopaz10/',
                    'https://twitter.com/nicopaz10',
                ],
            ],
        ],
    ];

    if (is_singular('post') || is_singular('page')) {
        $schema['@graph'][] = [
            '@type'         => 'BreadcrumbList',
            'itemListElement' => [
                [
                    '@type'    => 'ListItem',
                    'position' => 1,
                    'name'     => __('Home', 'nicopaz'),
                    'item'     => $site_url,
                ],
                [
                    '@type'    => 'ListItem',
                    'position' => 2,
                    'name'     => get_the_title(),
                    'item'     => get_permalink(),
                ],
            ],
        ];
    }

    echo '<script type="application/ld+json">' . wp_json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . '</script>' . "\n";
}
add_action('wp_head', 'nicopaz_schema_markup', 6);
