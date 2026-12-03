<?php

/**
 * Cette classe permet de gérer un système BBCode
 * 
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class bbParser {

    /**
     * Cette classe permet de gérer un système BBCode
     */
    public function __construct() {
        echo html_structures::script("../commun/src/bbparser/jquery.bbcode.js");
    }

    /**
     * Applique une interface BBCode à un textarea
     * 
     * @param string $name id du textarea à gérer
     */
    public function texarea_to_bbeditor($name) {
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            $(document).ready(function () {
                $(<?= js::secure_var("#" . $name); ?>).bbcode();
            });
        </script>
        <?php
    }

    /**
     * Convertit une chaîne BBCode en HTML
     * 
     * @param string $str code BBCode à convertir en HTML
     * @return string HTML
     */
    public function getHtml($str) {
        $safe_url = function ($url) {
            $url = trim((string) $url);
            $probe = preg_replace("/\s+/", "", $url);
            if (preg_match("/^([a-z][a-z0-9+.-]*):/i", $probe, $m)) {
                if (!in_array(strtolower($m[1]), ["http", "https", "mailto", "tel"], true)) {
                    return false;
                }
            }
            return $url;
        };
        $str = preg_replace_callback("#\[url href=([^\]]*)\]([^\[]*)\[/url\]#i", function ($m) use ($safe_url) {
            $href = $safe_url($m[1]);
            $text = htmlspecialchars($m[2], ENT_QUOTES, "UTF-8");
            if ($href === false) {
                return $text;
            }
            return '<a href="' . htmlspecialchars($href, ENT_QUOTES, "UTF-8") . '" target="_blank" rel="nofollow">' . $text . '</a>';
        }, $str);
        $str = preg_replace_callback("#\[img\]([^\[]*)\[/img\]#i", function ($m) use ($safe_url) {
            $src = $safe_url($m[1]);
            if ($src === false) {
                return "";
            }
            return '<img src="' . htmlspecialchars($src, ENT_QUOTES, "UTF-8") . '" alt=""/>';
        }, $str);
        $str = preg_replace_callback("#\[b\](.*?)\[/b\]#si", function ($m) {
            return "<b>" . htmlspecialchars($m[1], ENT_QUOTES, "UTF-8") . "</b>";
        }, $str);
        $str = preg_replace_callback("#\[i\](.*?)\[/i\]#si", function ($m) {
            return "<i>" . htmlspecialchars($m[1], ENT_QUOTES, "UTF-8") . "</i>";
        }, $str);
        $str = preg_replace_callback("#\[u\](.*?)\[/u\]#si", function ($m) {
            return "<u>" . htmlspecialchars($m[1], ENT_QUOTES, "UTF-8") . "</u>";
        }, $str);
        $str = preg_replace("#\[hr\]#si", "<hr />", $str);
        return nl2br($str);
    }

}
