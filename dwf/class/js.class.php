<?php

/**
 * Cette classe gère des fonctions basiques de JavaScript
 * 
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com> 
 */
class js {

    /**
     * CETTE METHODE EST OBSELETTE !
     * ALIAS DE html5::before_title();
     * Ajoute un préfixe au titre de la page en cours
     * 
     * @param string $text Préfixe au titre
     */
    public static function before_title($text) {
        html5::before_title($text);
    }

    /**
     * Affiche un message à l'écran de l'utilisateur
     * 
     * @param string $msg Message à afficher
     */
    public static function alert($msg) {
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            alert(<?= self::js_string($msg); ?>);
        </script>
        <?php
    }

    /**
     * Affiche un message à l'écran de l'utilisateur
     * 
     * @param string $msg Message à afficher
     * @param string $title Titre du message à afficher
     */
    public static function alertify_alert($msg, $title = "Message") {
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            $(document).ready(function () {
                alertify.alert(<?= self::secure_var($title); ?>, <?= self::secure_var($msg); ?>);
            });
        </script>
        <?php
    }

    /**
     * Affiche un message à l'écran de l'utilisateur avant redirection
     * 
     * @param string $msg Message à afficher
     * @param string $title Titre du message à afficher
     * @param string $url URL de redirection
     */
    public static function alertify_alert_redir($msg, $url, $title = "Message") {
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            $(document).ready(function () {
                alertify.alert(<?= self::secure_var($title); ?>, <?= self::secure_var($msg); ?>, function () {
                    window.location = <?= self::secure_var(strtr($url . "___", ["&amp;___" => "", "___" => "", "&amp;" => "&"])); ?>;
                });
            });
        </script>
        <?php
    }

    /**
     * Affiche un message de log standard à l'écran de l'utilisateur
     * 
     * @param string $msg Log standard à afficher
     */
    public static function log_std($msg) {
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            $(document).ready(function () {
                alertify.message(<?= self::secure_var($msg); ?>);
            });
        </script>
        <?php
    }

    /**
     * Affiche un message de log success à l'écran de l'utilisateur
     * 
     * @param string $msg Log success à afficher
     */
    public static function log_success($msg) {
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            $(document).ready(function () {
                alertify.success(<?= self::secure_var($msg); ?>);
            });
        </script>
        <?php
    }

    /**
     * Affiche un message de log d'avertissement à l'écran de l'utilisateur
     * 
     * @param string $msg Log d'avertissement à afficher
     */
    public static function log_warning($msg) {
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            $(document).ready(function () {
                alertify.warning(<?= self::secure_var($msg); ?>);
            });
        </script>
        <?php
    }

    /**
     * Affiche un message de log d'erreur à l'écran de l'utilisateur
     * 
     * @param string $msg Log d'erreur à afficher
     */
    public static function log_error($msg) {
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            $(document).ready(function () {
                alertify.error(<?= self::secure_var($msg); ?>);
            });
        </script>
        <?php
    }

    /**
     * Redirige l'utilisateur vers l'url renseigné en paramètre (peut être un chemin relatif)
     * 
     * @param string $url Url de redirection
     */
    public static function redir($url) {
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            window.location = <?= self::js_string(strtr($url . "___", ["&amp;___" => "", "___" => "", "&amp;" => "&"])); ?>;
        </script>
        <?php
    }

    /**
     * Affiche un timer avant redirection
     * 
     * @param int $second Nombre de secondes avant redirection
     * @param string $p_id Id de la balise P ou doit être affiché le timer
     * @param string $url URL de redirection
     */
    public static function timer($second, $p_id, $url) {
        $minute = (int) ($second / 60);
        $second = $second % 60;
        $heur = (int) ($minute / 60);
        $minute = $minute % 60;
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            $(document).ready(function () {
                $minuterie_heur = <?= self::secure_var($heur); ?>;
                $minuterie_min = <?= self::secure_var($minute); ?>;
                $minuterie_sec = <?= self::secure_var($second); ?>;
                setInterval(function () {
                    if ($minuterie_sec == 0) {
                        $minuterie_sec = 59;
                        if ($minuterie_min != 0) {
                            $minuterie_min--;
                        } else {
                            $minuterie_min = 59;
                            if ($minuterie_heur != 0) {
                                $minuterie_heur--;
                            }
                        }
                    } else {
                        $minuterie_sec--;
                    }
                    if ($minuterie_sec == 0 && $minuterie_min == 0 && $minuterie_heur == 0) {
                        window.location = <?= self::secure_var($url); ?>;
                    }
                    document.getElementById(<?= self::secure_var($p_id); ?>).innerHTML = $minuterie_heur + ':' + $minuterie_min + ':' + $minuterie_sec;
                }, 1000);
            });
        </script>
        <?php
    }

    /**
     * Applique un éditeur CKEditor (WYSIWYG) à un textarea
     * @deprecated since version 21.24.10 Remplacé par TinyMCE
     * @param array $id Id du textarea
     * @param array $params Surcharge les paramètres à appliquer au CKEditor (code JavaScript voulu par le développeur, laissé brut ; laissez par défaut ou voir la doc)
     * @return \ckeditor Cette classe permet d'appliquer l'éditeur CKEditor (WYSIWYG) à un textarea 
     */
    public static function ckeditor($id, $params = []) {
        return new ckeditor($id, $params);
    }

    /**
     * Applique un éditeur TinyMCE (WYSIWYG) à un textarea
     * 
     * @deprecated since version 21.25.02 Remplacé par Summernote
     * @param array $id Id du textarea
     * @return \tinymce Cette classe permet d'appliquer l'éditeur TinyMCE (WYSIWYG) à un textarea 
     */
    public static function tinymce($id) {
        return new tinymce($id);
    }

    /**
     * Applique un éditeur Summernote (WYSIWYG) à un textarea
     * 
     * @param array $id Id du textarea
     * @return \summernote Cette classe permet d'appliquer l'éditeur Summernote (WYSIWYG) à un textarea 
     */
    public static function summernote($id) {
        return new summernote($id);
    }

    /**
     * Permet de lire un QRCode depuis une camera et afficher le resultat dans un élément HTML
     * Si l'élément HTML est un input alors le résultat deviendra la valeur de l'input
     * Il est déconseillé d'utiliser cette classe plusieurs fois dans la même page
     * @param string $id ID de l'ement HTML cible
     * @param boolean $debug affiche la webcam sur la page pour calibrer la lecture des QRCodes
     * @return \jsqr instance de jsqr
     */
    public static function jsqr($id, $debug = false) {
        return new jsqr($id, $debug);
    }

    /**
     * Créé un vTicker (suite de phrases qui défilent)
     * 
     * @param array $data Liste des phrases à afficher
     * @param string $id Id CSS du vTicker
     * @param array $params Surcharge les paramètres à appliquer au vTicker (code JavaScript voulu par le développeur, laissé brut ; laissez par défaut ou voir la documentation)
     * @return \vticker Créé un vTicker (suite de phrases qui défilent)
     */
    public static function vTicker($data, $id = "vticker", $params = []) {
        new vticker($data, $id, $params);
    }

    /**
     * Transforme un tableau HTML en Datatable
     * 
     * @param string $id Id CSS du datatable
     * @param string $params Surcharge les paramètres à appliquer au datatable (code JavaScript voulu par le développeur, laissé brut ; laissez par défaut ou voir la documentation)
     * @return \datatable Applique les fonctionnalitées de la librairie datatable à un tableau HTML
     */
    public static function datatable($id = "datatable", $params = []) {
        new datatable($id, $params);
    }

    /**
     * @deprecated since version 21.24.04
     * 
     * Afficher du code formaté et stylisé par la librairie SyntaxHightlighter http://alexgorbatchev.com/SyntaxHighlighter/
     *
     * @param string $code Le code à afficher
     * @param string $brush Le brush est lié au langage à utiliser (js par deafaut)<br />
     * Astuce script html/php : "php; html-script: true" <br />
     *  http://alexgorbatchev.com/SyntaxHighlighter/manual/brushes/
     * @param string $theme Le theme de SyntaxHightlighter à utiliser http://alexgorbatchev.com/SyntaxHighlighter/manual/themes/
     */
    public static function syntaxhighlighter($code, $brush = "js", $theme = "Default") {
        self::monaco_highlighter($code, $brush);
    }

    /**
     * Afficher du code formaté et stylisé par la librairie Monaco Editor en lecture seul
     * 
     * @param string $code Le code à afficher
     * @param string $language Language de programation, PHP par defaut
     */
    public static function monaco_highlighter($code, $language = "php") {
        new monaco_highlighter($code, $language);
    }

    /**
     * Retourne un bouton TTS
     * @param string $text Texte a lire
     * @param string $voice Voix TTS disponine dans les constantes MSEdgeTTS.
     * @param int $rate Le taux de parole (par défaut : 0, entre -50 et +50).
     * @param int $pitch La hauteur de la voix (par défaut : 0, entre -50 et +50).
     * @return string Bouton TTS
     * @deprecated since version 21.26.11
     */
    public static function MSEdgeTTS($text, $voice = MSEdgeTTS::VOICE_FR_FR_DENISE, $rate = 0, $pitch = 0) {
        return MSEdgeTTS_JS::TTS($text, $voice, $rate, $pitch);
    }

    /**
     * Permet l'affichage de galeries photos et vidéos via la librairie Fancybox
     * @param string $id Id du conteneur et nom de la galerie
     * @param array $data tableau de données de la galerie :
     * [ 
     *     [ "small"=>"minature.jpg", "big"=>"photo.jpg", "caption"=>"description HTML facultative" ],
     *     [ "small"=>"minature2.png", "big"=>"video.webm", "caption"=>"description HTML facultative" ],
     *     [ "small"=>"minature3.jpg", "big"=>"url youtube ou autre"]
     * ]
     * @param int $col Affichage en collones bootstrapDescription
     * "col-$col" 
     * exemple : 6 pour .col-6 et donc affichage sur 2 collones,
     * 4 pour 3 collones,
     * 3 pour 4 colonnes, ...
     */
    public static function fancybox($id, $data, $col = false) {
        $fancybox = new fancybox($id, $data);
        ($col ? $fancybox->in_cols($col) : $fancybox->simple());
    }

    /**
     * Organise dynamiquement les sous éléments d'un conteneur avec la librairie jquery "freetile"
     * 
     * @param string $id id CSS du conteneur freetile
     */
    public static function freetile($id) {
        new freetile($id);
    }

    /**
     * Organise dynamiquement les sous éléments d'un conteneur avec la librairie jquery "stalactite"
     * 
     * @param string $id id CSS du conteneur stalactite
     */
    public static function stalactite($id) {
        new stalactite($id);
    }

    /**
     * Applique l'effet "shuffleLetters" à un élément au chargement de la page
     * 
     * @param string $id id CSS de l'élément
     */
    public static function shuffle_letters($id) {
        new shuffle_letters($id);
    }

    /**
     * REQUIERT JQUERY-UI
     * Affiche la boite de dialogue de jquery-ui
     * 
     * @param string $name Nom de la boite de dialogue
     * @param string $title Titre de la boite de dialogue
     * @param string $html Contenu de la boite de dialogue ( au format HTML)
     */
    public static function dialog($name, $title, $html) {
        echo tags::tag("div", ["id" => $name, "title" => $title], $html);
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            $(<?= self::secure_var("#" . $name); ?>).dialog({autoOpen: true});
        </script>
        <?php
    }

    /**
     * Applique un effet accordéon à une structure : div#$id>(h3+div)*X
     * @param string $id Id CSS de l'accordéon
     * @param boolan $collapsible Si $collapible est passé à false , un volet de l'accordéon sera toujours ouvert, à true , tout les volets peuvent être fermés
     * @param boolan $heightStyle La taille d'un volet doit-il être relatif à son contenu ? (true / false, false par defaut )
     */
    public static function accordion($id = "accordion", $collapsible = true, $heightStyle = false) {
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            $(document).ready(function () {
                $(<?= self::secure_var("#" . $id); ?>).accordion(
        <?php
        if ($collapsible or $heightStyle) {
            echo '{';
            if ($collapsible) {
                echo 'collapsible:true,';
            }
            if ($heightStyle) {
                echo 'heightStyle:"content",';
            }
            echo 'classes:{"ui-accordion-header-active":"ui-accordion-header-active bg-info"}}';
        }
        ?>
                );
            });</script>
        <?php
    }

    /**
     * Transforme une liste ul>li en menu
     * @param string $id Id CSS de la liste
     */
    public static function menu($id = "menu") {
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            $(document).ready(function () {
                $(<?= self::secure_var("#" . $id); ?>).menu();
            });
        </script>
        <?php
    }

    /**
     * Affiche le carousel/slide de bootstrap
     * @param string $id Id css du carousel/slide
     * @param array $data Tableau contenant les images, les alternatives et les caption, 
     * format du tableau : array(array("img"=>"chamain/img.png","alt"=>"facultative","caption"=>"HTML facultative"));
     */
    public static function slider($id, $data) {
        $indicators = "";
        foreach ($data as $key => $value) {
            $attr = [
                "data-bs-target" => "#{$id}",
                "data-bs-slide-to" => $key,
                "aria-label" => "Slide {$key}",
            ];
            if ($key == 0) {
                $attr["class"] = "active";
                $attr["aria-current"] = "true";
            }
            $indicators .= tags::tag("button", $attr, "&nbsp;");
        }
        $indicators = tags::tag("div", ["class" => "carousel-indicators"], $indicators);
        $inner = "";
        foreach ($data as $key => $slide) {
            $inner .= tags::tag("div", ["class" => "carousel-item" . ($key ? "" : " active")],
                    tags::tag("img", ["src" => $slide["img"], "class" => "d-block w-100"]) .
                    (isset($slide["caption"]) ?
                    tags::tag("div", ["class" => "carousel-caption d-none d-md-block"], tags::tag("p", [], $slide["caption"])
                    ) : "")
            );
        }
        $inner = tags::tag("div", ["class" => "carousel-inner"], $inner);
        $buttons = tags::tag("button", ["class" => "carousel-control-prev", "type" => "button", "data-bs-target" => $id, "data-bs-slide" => "prev"],
                        tags::tag("span", ["class" => "carousel-control-prev-icon", "aria-hidden" => "true"],
                                tags::tag("span", ["class" => "visually-hidden"], "Previous")
                        )
                ) .
                tags::tag("a", ["href" => "#{$id}", "class" => "carousel-pause", "data-state" => "cycle", "data-bs-target" => "#{$id}"], html_structures::glyphicon("pause", "pause")) .
                tags::tag("button", ["class" => "carousel-control-next", "type" => "button", "data-bs-target" => $id, "data-bs-slide" => "next"],
                        tags::tag("span", ["class" => "carousel-control-next-icon", "aria-hidden" => "true"],
                                tags::tag("span", ["class" => "visually-hidden"], "Next")
                        )
                );
        echo tags::tag("div", ["id" => $id, "class" => "carousel slide"], $indicators . $inner . $buttons);
        ?>
        <script nonce="<?= csp::get_nonce() ?>">
            $(document).ready(function () {
                carousel = bootstrap.Carousel.getOrCreateInstance(document.querySelector(<?= self::secure_var("#" . $id); ?>));
                carousel.cycle();
                $(".carousel-pause").click(function () {
                    if ($(this).attr("data-state") == "cycle") {
                        carousel.pause();
                        $(".carousel-pause > .glyphicon").attr("class", "glyphicon glyphicon-play");
                        $(this).attr("data-state", "pause");
                    } else {
                        carousel.cycle();
                        $(".carousel-pause > .glyphicon").attr("class", "glyphicon glyphicon-pause");
                        $(this).attr("data-state", "cycle");
                    }
                });
                $(<?= self::secure_var("#" . $id); ?>).mouseleave(function () {
                    carousel.cycle();
                });
            });
        </script>
        <?php
    }

    /**
     * Encode une valeur PHP en littéral JavaScript sûr, à insérer dans une balise script.
     * Destiné aux données (texte, nombre, tableau, URL, identifiant), pas au code JavaScript écrit par le développeur.
     * @param mixed $v Valeur à encoder
     * @return string Littéral JavaScript (JSON, guillemets inclus pour une chaîne)
     */
    public static function secure_var($v) {
        return json_encode($v, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
    }

    /**
     * Retourne une chaîne JavaScript littérale (guillemets inclus) sûre à insérer dans une balise script
     * @param string $str Chaîne à convertir
     * @return string Chaîne JavaScript encodée en JSON
     */
    private static function js_string($str) {
        return self::secure_var((string) $str);
    }
}
