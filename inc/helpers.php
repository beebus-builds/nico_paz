<?php

if (!defined('ABSPATH')) exit;

function nicopaz_language_switcher()
{
    if (function_exists('pll_the_languages')) {
        $languages = pll_the_languages(['raw' => true]);
        if (!empty($languages)) {
            echo '<div class="flex items-center gap-1">';
            foreach ($languages as $lang) {
                $current = $lang['current_lang'] ? 'bg-nico-dark/10 dark:bg-white/20 text-nico-dark dark:text-white' : 'text-nico-dark/50 dark:text-white/50 hover:text-nico-dark dark:hover:text-white';
                printf(
                    '<a href="%s" class="px-2 py-1 rounded text-sm font-semibold uppercase transition-colors %s" aria-label="%s">%s</a>',
                    esc_url($lang['url']),
                    $current,
                    esc_attr($lang['name']),
                    esc_html(strtoupper($lang['slug']))
                );
            }
            echo '</div>';
        }
    }
}
