<?php

/**
 * Cette classe gère la messagerie, elle permet d'envoyer, de réceptionner ou de supprimer un message.
 * 
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class messagerie {

    /**
     * Instance de time
     * @var time Instance de time
     */
    private $_time;

    /**
     * Nom de la table utilisateurs
     * @var string Nom de la table utilisateurs
     */
    private $_table_user;

    /**
     * Nom du tuble de login/pseudo/nom de la table utilisateur
     * @var string Nom du tuble de login/pseudo/nom de la table utilisateur
     */
    private $_tuple_user;

    /**
     * Cette classe gère la messagerie, elle permet d'envoyer, de réceptionner ou de supprimer un message. 
     * 
     * @param string $table_user Nom de la table utilisateurs
     * @param string $tuple_user Nom du tuble de login/pseudo/nom de la table utilisateur
     */
    public function __construct($table_user, $tuple_user) {
        foreach ([$table_user, $tuple_user] as $name) {
            if (!is_string($name) or strlen($name) > 64 or !preg_match('/^[A-Za-z_][A-Za-z0-9_]*$/', $name)) {
                throw new InvalidArgumentException("messagerie : nom de table ou de colonne invalide");
            }
        }
        $this->_time = new time();
        $this->_table_user = $table_user;
        $this->_tuple_user = $tuple_user;
        new entity_generator([
            ["id", "int", true],
            ["heur", "string", false],
            ["contenu", "string", false],
            ["emet", $table_user, false],
            ["dest", $table_user, false],
            ["supp", "int", false]
                ], "message");
        $this->sub_menu();
    }

    /**
     * Retourne le nom affiché d'un utilisateur (accesseur issu de $tuple_user).
     * @param object|false $user Entité utilisateur
     * @return string Nom, ou chaîne vide si indisponible
     */
    private function get_user_name($user) {
        $getter = "get_" . $this->_tuple_user;
        return (is_object($user) and is_callable([$user, $getter])) ? (string) $user->$getter() : "";
    }

    /**
     * Affiche le sous-menu de la messagerie
     */
    private function sub_menu() {
        $route = [
            ["action" => "get", "title" => "Boite de réception", "text" => "BOITE DE RECEPTION"],
            ["action" => "write", "title" => "Écrire un message", "text" => "ECRIRE UN MESSAGE"],
            ["action" => "send", "title" => "Message envoyé", "text" => "MESSAGE ENVOYE"]
        ];
        (new sub_menu($this, $route, "action", "get"));
    }

    /**
     * Vue de l'envoi de message
     */
    public function write() {
        if (!isset($_GET["dest"])) {
            $_GET["dest"] = 0;
        } else {
            $_GET["dest"] = ((int) $_GET["dest"]);
        }
        $user = $this->_table_user;

        $users = $user::get_table_array("id!=:id", [":id" => session::get_user_id()]);
        $option = [];
        foreach ($users as $value) {
            $option[] = [$value["id"], $value[$this->_tuple_user], ($value["id"] == $_GET["dest"])];
        }
        $form = new form();
        $form->select("Envoyer a", "dest", $option);
        $form->textarea("Message", "msg");
        $form->submit("btn-primary", "");
        if (isset($_POST["dest"])) {
            if ($form->csrf_check()) {
                message::ajout(date("Y-m-d H:i:s"), $_POST["msg"], session::get_user_id(), $_POST["dest"], 0);
                js::alert("Votre message a bien été envoyé");
            } else {
                js::alert("ERREUR : le formulaire a expiré ou est invalide, le message n'a pas été envoyé !");
            }
            js::redir("index.php?page=" . $_GET["page"] . "&action=write");
        } else {
            $form->csrf_token();
            echo $form->render();
        }
    }

    /**
     * Vue de la boite de réception
     */
    public function get() {
        $form = new form();
        $csrf = $form->csrf_token();
        if (isset($_POST["messagerie_supp"]) and isset($_POST["id"])) {
            if ($form->csrf_check()) {
                $id = (int) $_POST["id"];
                if (message::get_count("dest=:dest and id=:id", [":dest" => session::get_user_id(), ":id" => $id]) != 0) {
                    $msg = message::get_from_id($id);
                    $msg->set_supp(1);
                }
            }
            js::redir("index.php?page={$_GET["page"]}&action=get");
        } else {
            $msg = message::get_collection("dest=:dest and supp=0", [":dest" => session::get_user_id()]);
            $data = [];
            if ($msg) {
                foreach ($msg as $value) {
                    $date = explode(" ", $value->get_heur());
                    $supp = tags::tag("form", ["class" => "form-inline d-inline", "method" => "post", "action" => "#"],
                                    $csrf .
                                    tags::tag("input", ["type" => "hidden", "name" => "messagerie_supp", "value" => "1"], false) .
                                    tags::tag("input", ["type" => "hidden", "name" => "id", "value" => (string) ((int) $value->get_id())], false) .
                                    tags::tag("button", ["type" => "submit", "class" => "btn btn-xs btn-danger btn_supp"], html_structures::glyphicon("remove", "Supprimer")));
                    $data[] = [html_structures::time($value->get_heur(), $this->_time->date_us_to_fr($date[0]) . "<br />" . $date[1]), htmlspecialchars($this->get_user_name($value->get_emet()), ENT_QUOTES, "UTF-8"), nl2br(htmlspecialchars((string) $value->get_contenu(), ENT_QUOTES, "UTF-8")), $supp];
                }
            }
            js::datatable();
            ?>
            <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
                $(document).ready(function () {
                    $(".btn_supp").click(function () {
                        return confirm("Etes-vous sur de vouloir supprimer ce message ?");
                    });
                });
            </script>
            <?php

            echo tags::tag("div", ["class" => "datatable"], html_structures::table(["date", "Emetteur", "Message", "Supprimer"], $data, "Messages reçus", "datatable"));
        }
    }

    /**
     * Vue de la boite d'envoi
     */
    public function send() {
        $msg = message::get_collection("emet=:emet", [":emet" => session::get_user_id()]);
        $data = [];
        if ($msg) {
            foreach ($msg as $value) {
                $date = explode(" ", $value->get_heur());
                $data[] = [html_structures::time($value->get_heur(), $this->_time->date_us_to_fr($date[0]) . "<br />" . $date[1]), htmlspecialchars($this->get_user_name($value->get_dest()), ENT_QUOTES, "UTF-8"), nl2br(htmlspecialchars((string) $value->get_contenu(), ENT_QUOTES, "UTF-8"))];
            }
        }
        js::datatable();
        echo tags::tag("div", ["class" => "datatable"], html_structures::table(array("date", "Destinataire", "Message"), $data, "Messages envoyé", "datatable"));
    }

    /**
     * Fonction de nettoyage automatique des messages
     * @param int $years Durée de vie (en années) des messages avant suppression (2 par defaut)
     */
    public static function purge_msg($years = 2) {
        $today_years = (date("Y") - $years) . "-" . date("m-d H:i:s");
        application::$_bdd->query("delete from message where heur<=:heur", [":heur" => $today_years]);
    }
}
