<?php

/**
 * Classe de config pour new_app.php
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com> 
 */
class config {

    /**
     * Title de new_app, utilisé par "new html5()"
     * @var string Title de de new_app, utilisé par "new html5()"
     */
    public static $_title = "Nouvelle Application";
    public static $_prefix = "new_app";
    public static $_sitemap = false;
}

/**
 * Cette classe permet de créer une nouvelle application dans DWF
 */
class new_app {

    /**
     * Valeurs validées du formulaire
     * @var array Valeurs validées du formulaire
     */
    private $_values = [];

    /**
     * Démarre la session PHP propre à new_app (support du jeton CSRF)
     */
    private function session_start() {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            ini_set("session.cookie_samesite", "Lax");
            ini_set("session.cookie_httponly", "1");
            ini_set("session.use_strict_mode", "1");
            session_name("new_app_sid");
            session_start();
        }
        if (empty($_SESSION["new_app_csrf"]) or !is_string($_SESSION["new_app_csrf"])) {
            $_SESSION["new_app_csrf"] = bin2hex(random_bytes(16));
        }
    }

    /**
     * Vérifie le jeton CSRF (comparaison en temps constant) puis le renouvelle
     * @return bool Jeton valide ou non
     */
    private function csrf_check() {
        $valid = (isset($_POST["new_app_csrf"]) and is_string($_POST["new_app_csrf"]) and hash_equals($_SESSION["new_app_csrf"], $_POST["new_app_csrf"]));
        $_SESSION["new_app_csrf"] = bin2hex(random_bytes(16));
        return $valid;
    }

    /**
     * Cette classe permet de créer une nouvelle application dans DWF
     */
    public function __construct() {
        $this->classloader();
        service::security_check();
        $this->session_start();
        new html5();
        $this->header();
        $this->form();
        $this->exec();
    }

    /**
     * Entête de new_app
     */
    private function header() {
        ?>
        <style type="text/css">
            form{
                width: 90%;
            }
            .border_right{
                border-right: lightgray solid 1px;
            }
        </style>
        <header class="page-header bg-info">
            <h1>Nouvelle Application <br /><small>Créer une nouvelle application avec DWF</small></h1>
        </header>
        <?php
    }

    /**
     * Formulaire de new_app
     */
    private function form() {
        $form = new form();
        echo $form->get_open_form();
        echo '<input type="hidden" name="new_app_csrf" value="' . $_SESSION["new_app_csrf"] . '" />';
        ?>
        <div class="row">
            <div class="col-sm-6 border_right">
                <?php
                echo $form->open_fieldset("Application") .
                $form->input("Nom du dossier (apparait dans l'url)", "dirname") .
                $form->input("Titre de l'application (apparait dans le \"title\" des page)", "title") .
                $form->input("Préfixe (technique, utilisé pour les sessions, log, ...)", "prefix");
                $option = [];
                foreach (hash_algos() as $ha) {
                    switch (strlen(hash($ha, "test"))) {
                        case 8:
                            $force = "non sécurisé/déconseillé";
                            break;
                        case 32:
                            $force = "insuffisant";
                            break;
                        case 40:
                            $force = "très faible";
                            break;
                        case 48:
                            $force = "faible";
                            break;
                        case 56:
                            $force = "médiocre";
                            break;
                        case 64:
                            $force = "moyens";
                            break;
                        case 80:
                            $force = "fort";
                            break;
                        case 96:
                            $force = "très fort";
                            break;
                        case 128:
                            $force = "Excellent/conseillé";
                            break;
                    }
                    $option[] = array($ha, $ha . " (" . $force . ")", ($ha == "sha512"));
                }
                echo $form->select("Hash (hash à utiliser pour chiffrer les mots de passe)", "hash", $option);
                $option = [["default", "Default"]];
                foreach (bootstrap_theme::get_bootstrap_themes() as $theme) {
                    $option[] = [$theme, $theme];
                }
                echo $form->select("Theme", "theme", $option) .
                $form->checkbox("Services interne (un dossier de service sera créé dans le projet)", "srv", "srv") .
                $form->close_fieldset();
                ?>
            </div>
            <div class="col-sm-6">
                <?=
                $form->open_fieldset("Base de données (PDO)") .
                $form->select("type", "pdo_type", [
                    ["mysql", "MySQL", true],
                    ["sqlite", "SQLite"],
                ]) .
                $form->input("Host", "pdo_host", "text", "localhost", false) .
                $form->input("Login", "pdo_login", "text", "", false) .
                $form->input("Password", "pdo_psw", "password", "", false) .
                $form->input("Database", "pdo_dbname") .
                $form->checkbox("Créer la base de données (si elle n'existe pas)", "dbcreate", "1", "", true) .
                $form->close_fieldset();
                ?> 
            </div>
        </div>
        <hr />
        <div class="row">
            <div class="col-sm-6 border_right">
                <?=
                $form->open_fieldset("Websocket") .
                $form->checkbox("Créer le serveur de websocket dans le projet", "ws", "ws") .
                $form->input("Host", "ws_host", "text", "0.0.0.0", false) .
                $form->input("Port", "ws_port", "number", "9000", false) .
                $form->select("SSL", "ws_ssl", [["1", "true"], ["0", "false", true]]) .
                $form->close_fieldset();
                ?>
            </div>
            <div class="col-sm-6">
                <?=
                $form->open_fieldset("SMTP") .
                $form->input("Host", "smtp_host", "text", "localhost") .
                $form->select("Auth", "smtp_auth", [["1", "true", true], ["0", "false"]]) .
                $form->input("Login", "smtp_login", "text", "", false) .
                $form->input("Password", "smtp_psw", "password", "", false) .
                $form->close_fieldset();
                ?> 
            </div>
        </div>
        <hr />
        <div class="row">
            <div class="col-sm-5"></div>
            <div class="col-sm-7">
                <?= $form->submit("btn-primary", "Créer le projet"); ?>
            </div>
        </div>
        <hr />
        <?php
        echo $form->get_close_form();
        $this->js();
    }

    /**
     * Js du formulaire
     */
    private function js() {
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            $(document).ready(function () {
                $("title").text("<?= config::$_title ?>");
                $("#pdo_type").change(function () {
                    if ($("#pdo_type").val() == "sqlite") {
                        $("#pdo_host, #pdo_login, #pdo_psw").attr("disabled", "disabled").attr("readonly", "readonly");
                    } else {
                        $("#pdo_host, #pdo_login, #pdo_psw").removeAttr("disabled", "disabled").removeAttr("readonly", "readonly");
                    }
                });
                $("#smtp_auth").change(function () {
                    if ($("#smtp_auth").val() == 0) {
                        $("#smtp_login, #smtp_psw").attr("disabled", "disabled").attr("readonly", "readonly");
                    } else {
                        $("#smtp_login, #smtp_psw").removeAttr("disabled", "disabled").removeAttr("readonly", "readonly");
                    }
                });
            });
        </script>
        <?php
    }

    /**
     * Retourne une valeur POST sous forme de chaîne
     * @param string $key Nom du champ
     * @return string Valeur ("" si absente ou si ce n'est pas une chaîne)
     */
    private function post($key) {
        return (isset($_POST[$key]) and is_string($_POST[$key])) ? $_POST[$key] : "";
    }

    /**
     * Valide les champs du formulaire (liste blanche, expressions régulières strictes)
     * @return array Liste des erreurs (vide si tout est valide), les valeurs validées sont dans $this->_values
     */
    private function validate() {
        $err = [];
        $v = [];
        $v["dirname"] = strtolower($this->post("dirname"));
        if (!preg_match('/^[a-z0-9][a-z0-9_-]{0,63}$/', $v["dirname"])) {
            $err[] = "Nom du dossier invalide (lettres, chiffres, _ et - uniquement)";
        } elseif (file_exists("../" . $v["dirname"])) {
            $err[] = "Le dossier existe déjà";
        }
        $v["title"] = $this->post("title");
        if (!preg_match('/^[^\x00-\x1F\x7F]{1,100}$/u', $v["title"])) {
            $err[] = "Titre invalide (1 à 100 caractères, sans caractère de contrôle)";
        }
        $v["prefix"] = $this->post("prefix");
        if (!preg_match('/^[A-Za-z0-9_]{1,32}$/', $v["prefix"])) {
            $err[] = "Préfixe invalide (lettres, chiffres et _ uniquement)";
        }
        $v["hash"] = $this->post("hash");
        if (!in_array($v["hash"], hash_algos(), true)) {
            $err[] = "Algorithme de hash inconnu";
        }
        $v["theme"] = $this->post("theme");
        if ($v["theme"] !== "default" and !in_array($v["theme"], bootstrap_theme::get_bootstrap_themes(), true)) {
            $err[] = "Thème inconnu";
        }
        $v["pdo_type"] = $this->post("pdo_type");
        if (!in_array($v["pdo_type"], ["mysql", "sqlite"], true)) {
            $err[] = "Type de base de données inconnu";
        }
        $v["pdo_dbname"] = $this->post("pdo_dbname");
        if (!preg_match('/^[A-Za-z_][A-Za-z0-9_]{0,63}$/', $v["pdo_dbname"])) {
            $err[] = "Nom de base de données invalide (lettres, chiffres et _ uniquement)";
        }
        $v["pdo_host"] = $this->post("pdo_host");
        $v["pdo_login"] = $this->post("pdo_login");
        $v["pdo_psw"] = $this->post("pdo_psw");
        $v["smtp_host"] = $this->post("smtp_host");
        $v["smtp_login"] = $this->post("smtp_login");
        $v["smtp_psw"] = $this->post("smtp_psw");
        $v["ws_host"] = $this->post("ws_host");
        if ($v["pdo_type"] === "sqlite") {
            $v["pdo_host"] = $v["pdo_login"] = $v["pdo_psw"] = "";
        }
        $v["smtp_auth"] = ($this->post("smtp_auth") === "0" ? "false" : "true");
        if ($v["smtp_auth"] === "false") {
            $v["smtp_login"] = $v["smtp_psw"] = "";
        }
        foreach (["pdo_host", "smtp_host", "ws_host"] as $k) {
            if ($v[$k] !== "" and !preg_match('/^[A-Za-z0-9._:\-]{1,255}$/', $v[$k])) {
                $err[] = "Hôte invalide : " . $k;
            }
        }
        foreach (["pdo_login", "pdo_psw", "smtp_login", "smtp_psw"] as $k) {
            if (!preg_match('/^[^\x00-\x1F\x7F]{0,255}$/u', $v[$k])) {
                $err[] = "Valeur invalide (sans caractère de contrôle, 255 caractères maximum) : " . $k;
            }
        }
        $v["ws_port"] = $this->post("ws_port");
        if (!ctype_digit($v["ws_port"]) or (int) $v["ws_port"] < 1 or (int) $v["ws_port"] > 65535) {
            $err[] = "Port websocket invalide (1 à 65535)";
        }
        $v["ws_ssl"] = ($this->post("ws_ssl") === "1" ? "true" : "false");
        $this->_values = $v;
        return $err;
    }

    /**
     * Prépare une valeur à insérer entre guillemets doubles dans un fichier PHP généré
     * @param string $value Valeur déjà validée (sans caractère de contrôle)
     * @return string Valeur utilisable dans une chaîne PHP entre guillemets doubles
     */
    private function php_str($value) {
        return strtr($value, ["\\" => "\\\\", '"' => '\\"', "$" => "\\$"]);
    }

    /**
     * Execution du formulaire
     */
    private function exec() {
        if (isset($_POST["dirname"])) {
            if (!$this->csrf_check()) {
                http_response_code(403);
                js::alert("Jeton CSRF invalide, rechargez la page.");
                return;
            }
            $err = $this->validate();
            if (!empty($err)) {
                js::alert(implode("\n", $err));
                return;
            }
            $this->create_dir();
            $this->create_database();
            $msg = strtr(htmlspecialchars($this->_values["title"], ENT_QUOTES, "UTF-8"), ["\\" => "&#92;"]);
            js::alertify_alert_redir($msg . " a été créé avec succès !", "../" . $this->_values["dirname"] . "/index.php");
        }
    }

    /**
     * Fonction de création des dossiers et fichiers des applications
     */
    private function create_dir() {
        $dir = "../" . $this->_values["dirname"];
        $dir_class = $dir . "/class";
        $dir_entity = $dir . "/class/entity";
        $dir_src = $dir . "/src";
        $dir_src_compact = $dir . "/src/compact";
        $file_index_entity = $dir_entity . "/index.php";
        $file_index = $dir . "/index.php";
        $file_pages = $dir_class . "/pages.class.php";
        $file_config = $dir_class . "/config.class.php";
        $file_htaccess = $dir_class . "/.htaccess";
        mkdir($dir, 0775, true);
        $this->check_create_dir($dir);
        mkdir($dir_class, 0775, true);
        $this->check_create_dir($dir_class);
        mkdir($dir_entity, 0775, true);
        $this->check_create_dir($dir_entity);
        mkdir($dir_src, 0775, true);
        $this->check_create_dir($dir_src);
        mkdir($dir_src_compact, 0775, true);
        $this->check_create_dir($dir_src_compact);
        /* index_entity */
        $index_entity = '<?php header("Location: ../../index.php");';
        $this->create_file($file_index_entity, $index_entity);
        /* htaccess */
        $htaccess = "Order Deny,Allow \n Deny from All \n Allow from localhost";
        $this->create_file($file_htaccess, $htaccess);
        /* index */
        $this->create_file($file_index, file_get_contents("./new_app_tpl/index"));
        /* page */
        $pages = strtr(file_get_contents("./new_app_tpl/pages"), [
            "{{TITLE}}" => htmlspecialchars($this->_values["title"], ENT_QUOTES, "UTF-8"),
            "{{YEAR}}" => date("Y")
        ]);
        $this->create_file($file_pages, $pages);
        /* config */
        $v = $this->_values;
        $config = strtr(file_get_contents("./new_app_tpl/config"), [
            "{{PDO_TYPE}}" => $v["pdo_type"],
            "{{PDO_HOST}}" => $this->php_str($v["pdo_host"]),
            "{{PDO_DBNAME}}" => $v["pdo_dbname"],
            "{{PDO_LOGIN}}" => $this->php_str($v["pdo_login"]),
            "{{PDO_PSW}}" => $this->php_str($v["pdo_psw"]),
            "{{HASH_ALGO}}" => $v["hash"],
            "{{SALT}}" => base64_encode(random_bytes(32)),
            "{{TITLE}}" => $this->php_str($v["title"]),
            "{{PREFIX}}" => $v["prefix"],
            "{{THEME}}" => $v["theme"],
            "{{SMTP_HOST}}" => $v["smtp_host"],
            '"{{SMTP_AUTH}}"' => $v["smtp_auth"],
            "{{SMTP_LOGIN}}" => $this->php_str($v["smtp_login"]),
            "{{SMTP_PSW}}" => $this->php_str($v["smtp_psw"]),
            "{{WS_HOST}}" => $v["ws_host"],
            "{{WS_PORT}}" => $v["ws_port"],
            '"{{WS_SSL}}"' => $v["ws_ssl"],
        ]);
        $this->create_file($file_config, $config);
        //services
        if (isset($_POST["srv"])) {
            $dir_services = $dir . "/services";
            mkdir($dir_services, 0775, true);
            $this->check_create_dir($dir_services);
            $this->create_file($dir_services . "/index.php", file_get_contents("./new_app_tpl/services"));
        }
        //websocket
        if (isset($_POST["ws"])) {
            $dir_ws = $dir . "/websocket";
            mkdir($dir_ws, 0775, true);
            $this->check_create_dir($dir_ws);
            $this->create_file($dir_ws . "/index.php", file_get_contents("./new_app_tpl/ws"));
        }
    }

    /**
     * Fonction de création de fichier
     * @param string $filename nom de fichier
     * @param string $data contenue
     */
    private function create_file($filename, $data) {
        file_put_contents($filename, $data);
        $this->check_create_dir($filename);
    }

    /**
     * Vérifie si un dossier ou un fichier est créé, ARRETE IMMEDIATEMENT LE SCRIPT EN CAS D'ERREUR
     * @param string $file_or_dir Dossier ou fichier
     */
    private function check_create_dir($file_or_dir) {
        if (!file_exists($file_or_dir)) {
            js::alert($file_or_dir . " n'a pu être créé, merci de vérifier droits du dossier HTML");
        }
    }

    /**
     * Créé la base de données
     */
    private function create_database() {
        $v = $this->_values;
        try {
            switch ($v["pdo_type"]) {
                case "sqlite":
                    file_put_contents("../" . $v["dirname"] . "/class/entity/" . $v["pdo_dbname"] . ".sqlite", "");
                    break;
                case "mysql":
                default:
                    (new PDO("mysql:host=" . $v["pdo_host"], $v["pdo_login"], $v["pdo_psw"]))->query("CREATE DATABASE IF NOT EXISTS " . bdd::ident($v["pdo_dbname"], "mysql"));
                    break;
            }
        } catch (Exception $exc) {
            echo htmlspecialchars($exc->getMessage(), ENT_QUOTES, "UTF-8");
        }
    }

    /**
     * Inclut toutes les classes du dossier "dwf/class" se finissant par ".class.php" <br /> 
     * Vous pouvez créer vos propres classes avec cette extension pour les charger automatiquement avant de les utiliser dans votre application 
     */
    private function classloader() {
        spl_autoload_register(function ($class) {
            $file = __DIR__ . "/../../dwf/class/" . $class . ".class.php";
            if (file_exists($file)) {
                require_once $file;
            }
        });
    }
}

new new_app();
