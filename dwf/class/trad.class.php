<?php

/**
 * Cette classe permet de gérer des traductions sur le principe de "clés" afin de créer facilement des applications multilingues 
 * 
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com> 
 */
class trad extends singleton {

    /**
     * Sigle de la langue de l'utilisateur
     * @var string Sigle de la langue de l'utilisateur
     */
    private $_lang;

    /**
     * Système utilisé pour gérer les traductions ( SQL ou JSON )
     * @var string Système utilisé pour gérer les traductions ( SQL ou JSON )
     */
    private $_type;

    /**
     * Cette classe permet de gérer des traduction sur le principe de "clés" afin de créer facilement des applications multilingues 
     * 
     * @param string $lang_default Langue par défaut de l'utilisateur ( fr par defaut )
     * @param string $type Type de système utilisé pour les traductions (sql par defaut, ou json)
     */
    public function __construct($lang_default = "fr", $type = "sql") {
        if (!session::get_lang()) {
            session::set_lang($lang_default);
        }
        $this->_type = $type;
        switch ($this->_type) {
            case "sql":
                new entity_generator(array(array("id", "int", true), array("keyword", "string", false), array("lang", "string", false), array("texte", "string", false)), "lang_sub", true, true);
                $lang = lang_sub::get_table_array("lang=:lang", [":lang" => session::get_lang()]);
                foreach ($lang as $value) {
                    $this->_lang[$value["keyword"]] = $value["texte"];
                }
                break;
            case "json":
                $file = "lang/" . session::get_lang() . ".json";
                if (!file_exists($file)) {
                    mkdir("lang");
                    file_put_contents($file, "{}", LOCK_EX);
                }
                dwf_exception::check_file_writed($file);
                $decoded = json_decode((string) @file_get_contents($file), true);
                $this->_lang = (is_array($decoded) ? $decoded : []);
                break;
            default:
                break;
        }
    }

    /**
     * Traduit un texte en fonction de la clé passée en parametre et la langue de l'utilisateur 
     * 
     * @param string $key Clé de traduction
     * @return string Tradution associée selon la langue choisie 
     */
    public function t($key) {
        return ((isset($this->_lang[$key]) and !empty($this->_lang[$key]) ) ? $this->_lang[$key] : $key);
    }

    /**
     * Affiche l'interface d'administration pour gérer les traductions
     */
    public function admin() {
        switch ($this->_type) {
            case "sql":
                new admin_controle("lang_sub");
                break;
            case "json":
                if (isset($_GET["lang"]) and in_array("lang/" . $_GET["lang"] . ".json", glob("lang/*.json"))) {
                    if (isset($_POST["trad_form"])) {
                        $data = array();
                        foreach ($_POST["trad"] as $value) {
                            if (!empty($value["key"])) {
                                $data[$value["key"]] = $value["value"];
                            }
                        }
                        file_put_contents("lang/" . $_GET["lang"] . ".json", json_encode($data), LOCK_EX);
                        js::alert("Le fichier de traduction a bien été mis à jour");
                        js::redir(application::get_url(array("lang")));
                    } else {
                        if (file_exists($file = "lang/" . $_GET["lang"] . ".json")) {
                            $decoded = json_decode((string) @file_get_contents($file), true);
                            $lang = (is_array($decoded) ? $decoded : []);
                            //js::datatable();
                            ?>
                            <h2>Fichier de traduction <?= htmlspecialchars($_GET["lang"]); ?></h2>
                            <?php
                            $form = new form("form_trad");
                            echo $form->get_open_form() .
                            $form->hidden("trad_form", 1);
                            compact_css::get_instance()->add_style((new css)
                                            ->add_rule(".form_trad", ["width" => "900px"])
                                            ->add_rule(".form_trad #datatable", ["margin" => "0 auto"])
                                            ->add_rule(".form_trad #datatable>tbody>tr>td>input", ["width" => "300px"])
                                            ->add_rule(".form_trad #datatable>tbody>tr>td+td>input", ["width" => "600px"])
                            );
                            $i = 0;
                            $data = [];
                            foreach ($lang as $key => $value) {
                                $data[] = [
                                    tags::tag("input", ["type" => "text", "name" => "trad[" . $i . "][key]", "value" => $key]),
                                    tags::tag("input", ["type" => "text", "name" => "trad[" . $i . "][value]", "value" => $value])
                                ];
                                $i++;
                            }
                            $data[] = [
                                tags::tag("input", ["type" => "text", "name" => "trad[" . $i . "][key]"]),
                                tags::tag("input", ["type" => "text", "name" => "trad[" . $i . "][value]"])
                            ];
                            echo html_structures::table(["Keyword", "Texte"], $data, "", "datatable");
                            ?>
                            <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
                                $(document).ready(function () {
                                    i = <?= js::secure_var((int) $i); ?>;
                                    $("#addkey").click(function (e) {
                                        e.preventDefault();
                                        $("#datatable>tbody").append('<tr><td><input type="text" name="trad[' + i + '][key]" /></td><td><input type="text" name="trad[' + i + '][value]" /></td></tr>');
                                        i++;
                                    });
                                });
                            </script>
                            <?php
                            echo tags::tag("a", ["href" => "#", "id" => "addkey"], "Ajouter une clé") .
                            $form->submit('btn-primary') .
                            $form->get_close_form();
                        } else {
                            js::alert("Le fichier de traduction n'existe pas !");
                            js::redir(application::get_url(array("lang")));
                        }
                    }
                } else {
                    $ul = [];
                    foreach (glob("lang/*.json") as $value) {
                        $v = explode("lang/", $value);
                        $v = strtr($v[1], array(".json" => ""));
                        $ul[] = html_structures::a_link(application::get_url(array("lang")) . "lang=" . $v, $v);
                    }
                    echo html_structures::ul($ul);
                    $form = new form();
                    $form->input("Langue (Sigle, exemple : en, es, it, ru, ...)", "add_lang");
                    $form->submit("btn-primary", "Ajouter");
                    echo $form->render();
                    if (isset($_POST["add_lang"])) {
                        $file = "lang/" . ($add_lang = strtr($_POST["add_lang"], array("." => "", "/" => "", "\\" => "", "'" => "", '"' => ""))) . ".json";
                        if (!file_exists($file)) {
                            file_put_contents($file, "{}", LOCK_EX);
                            js::alert("Le fichier de traduction a bien été créé");
                            js::redir(application::get_url() . "lang=" . $add_lang);
                        } else {
                            js::alert("Le fichier de traduction existe déjà !");
                            js::redir(application::get_url() . "lang=" . $add_lang);
                        }
                    }
                }
                break;
            default:
                break;
        }
    }
}
