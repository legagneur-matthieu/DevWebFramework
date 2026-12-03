<?php

/**
 * Cette classe permet d'appliquer l'éditeur CKEditor (WYSIWYG) à un textarea 
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class ckeditor {

    /**
     * Permet de vérifier que la librairie CKEditor a bien été appelée qu'une fois.
     * @var boolean Permet de vérifier que la librairie CKEditor a bien été appelée qu'une fois.
     */
    private static $_called = false;

    /**
     * Paramètres par défaut du CKEditor
     * 
     * @var array Paramètres par défaut du CKEditor
     */
    private $_params = [];

    /**
     * Cette classe permet d'appliquer l'éditeur CKEditor (WYSIWYG) à un textarea 
     * 
     * @param array $id Id du textarea
     * @param array $params Surcharge les paramètres à appliquer au CKEditor (code JavaScript voulu par le développeur, laissé brut ; laissez par défaut ou voir la documentation)
     */
    public function __construct($id, $params = []) {
        if (!self::$_called) {
            echo html_structures::script("../commun/src/js/ckeditor/ckeditor.js");
            export_dwf::add_files([realpath("../commun/src/js/ckeditor")]);
            self::$_called = true;
        }
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            $(document).ready(function () {
            CKEDITOR.replace(<?= js::secure_var($id); ?><?php
        if (count($params) or count($this->_params)) {
            ?>
                , {<?php
            foreach ($params as $key => $value) {
                $this->_params[$key] = $value;
            }
            foreach ($this->_params as $key => $value) {
                echo $key . ': ' . $value . ', ';
            }
            ?>
                }
            <?php
        }
        ?>
            );
            $(<?= js::secure_var("#" . $id); ?>).parents("form").css("width", "100%");
            setTimeout(function(){
            $(".cke_notification_warning").hide();
            }, 1000);
            }
            );
        </script>
        <?php
    }

    /**
     * Filtre de sécurité à utiliser lors de l'exécution d'un formulaire pour filter les balises utilisées dans CKEditor ( protection XSS )
     * 
     * @param string $str Retour du CKEditor
     * @param string $more_tags Balises supplémentaires à autoriser (format strip_tags : "<mark></mark>"), transmises à html_sanitizer::clean()
     */
    public function parse($str, $more_tags = "") {
        return html_sanitizer::clean($str, $more_tags);
    }
}
