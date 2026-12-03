<?php

/**
 * Cette classe gère l'administration des catégories d'articles
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class g_categorie_article {

    /**
     * Cette classe gère l'administration des catégories d'articles
     */
    public function __construct() {
        if (isset($_GET["action"])) {
            if ($_GET["action"] == "cat_modif") {
                $this->g_categorie_modif();
            } elseif ($_GET["action"] == "cat_supp") {
                $this->g_categorie_supp();
            } else {
                $this->g_categorie_default();
            }
        } else {
            $this->g_categorie_default();
        }
    }

    /**
     * Gère la modification de catégories
     */
    private function g_categorie_modif() {
        if ($_GET["id"] != 1 and $_GET["id"] != 2 and math::is_int($_GET["id"])) {
            if (cat_article::get_count("id=:id", [":id" => $_GET["id"]]) != 0) {
                $cat = cat_article::get_from_id($_GET["id"]);
                $form = new form();
                $form->open_fieldset("Modifer une categorie");
                $form->input("Nom de la catégorie", "cat_nom", "", $cat->get_nom());
                $form->submit("btn-primary", "Modifier");
                $form->close_fieldset();
                echo $form->render();
                if (isset($_POST["cat_nom"])) {
                    $cat->set_nom($_POST["cat_nom"]);
                    js::alert("La catégorie a bien été modifié");
                    js::redir("index.php?page=" . $_GET["page"] . "&admin=g_categorie");
                }
            } else {
                js::alert("ERREUR : Cette catégorie n'existe pas !");
                js::redir("index.php?page=" . $_GET["page"] . "&admin=g_categorie");
            }
        } else {
            js::alert("ERREUR : Cette catérogie est protégé !");
            js::redir("index.php?page=" . $_GET["page"] . "&admin=g_categorie");
        }
    }

    /**
     * Gère la suppresion de catégories
     */
    private function g_categorie_supp() {
        if ($_GET["id"] != 1 and $_GET["id"] != 2 and math::is_int($_GET["id"])) {
            if (cat_article::get_count("id=:id", [":id" => $_GET["id"]]) == 0) {
                js::alert("ERREUR : Cette catégorie n'existe pas !");
                js::redir("index.php?page=" . $_GET["page"] . "&admin=g_categorie");
                return;
            }
            $form = new form();
            $form->hidden("confirm", 1);
            $form->submit("btn btn-danger w-100", "Oui");
            $form->csrf_token();
            if (isset($_POST["confirm"]) and $form->csrf_check()) {
                $cat = cat_article::get_table_array("id=:id", [":id" => $_GET["id"]]);
                $articles = article::get_collection("categorie=:id", [":id" => $_GET["id"]]);
                if ($articles) {
                    foreach ($articles as $a) {
                        $a->set_categorie("1");
                    }
                }
                $modules = module_article::get_collection();
                if ($modules) {
                    foreach ($modules as $m) {
                        $categories = (array) json_decode($m->get_categories());
                        if (in_array($_GET["id"], $categories)) {
                            $m->set_categories(strtr($m->get_categories(), [$cat[0]["id"] . "," => "", "," . $cat[0]["id"] . "}" => "}", "," . $cat[0]["id"] . "]" => "]"]));
                        }
                    }
                }
                cat_article::delete_by_id($cat[0]["id"]);
                js::alertify_alert_redir("La catégorie « " . htmlspecialchars($cat[0]["nom"], ENT_QUOTES, "UTF-8") . " » a bien été supprimée", application::get_url(["action", "id"]));
            }
            ?>
            <div class="row">
                <div class="col-6">
                    <?= $form->render() ?>
                </div>
                <div class="col-6">
                    <div class="mx-auto" style="width: 300px;">
                        <a href="<?= application::get_url(["action", "id"]) ?>" class="btn btn-primary text-center w-100">Non</a>
                    </div>
                </div>
            </div>
            <?php
        } else {
            js::alert("ERREUR : Cette catérogie est protégé !");
            js::redir("index.php?page=" . $_GET["page"] . "&admin=g_categorie");
        }
    }

    /**
     * Gère l'affichage et l'ajout de catégories
     */
    private function g_categorie_default() {
        $categogies = cat_article::get_table_array();
        js::datatable();
        $data = [];
        foreach ($categogies as $cat) {
            $data[] = (($cat["id"] != 1 and $cat["id"] != 2) ? [
                html_structures::a_link("index.php?page=" . $_GET["page"] . "&amp;admin=" . $_GET["admin"] . "&amp;action=cat_modif&amp;id=" . $cat["id"], $cat["nom"]),
                html_structures::a_link("index.php?page=" . $_GET["page"] . "&amp;admin=" . $_GET["admin"] . "&amp;action=cat_supp&amp;id=" . $cat["id"], html_structures::glyphicon("remove", "Supprimer"), "btn btn-xs btn-danger navbar-right")
                    ] : [$cat["nom"], ""]);
        }
        echo html_structures::table(["Nom", "Supprimer"], $data, "", "datatable") . html_structures::hr();
        $form = new form();
        $form->open_fieldset("Ajouter une categorie");
        $form->input("Nom de la catégorie", "cat_nom");
        $form->submit("btn-primary");
        $form->close_fieldset();
        echo $form->render();
        if (isset($_POST["cat_nom"])) {
            if (cat_article::get_count("nom=:nom", [":nom" => (string) $_POST["cat_nom"]]) == 0) {
                cat_article::ajout($_POST["cat_nom"]);
                js::alert("Votre catégorie a bien été ajouté");
                js::redir("");
            } else {
                js::alert("ERREUR : Cette catégorie existe déjà !");
            }
        }
    }

}
