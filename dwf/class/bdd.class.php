<?php

/**
 * Cet objet gère la connexion et les traitements de la base de données
 * Quelques fonctions servent à vérifier ou protéger les données
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class bdd extends singleton {

    /**
     * Instance de PDO
     * 
     * @var PDO Instance de PDO
     */
    private $_pdo;

    /**
     * Tableau de débogage 
     * @var array Tableau de débogage 
     */
    public static $_debug = [
        "nb_req" => 0,
        "memory" => 0,
        "satatements" => []
    ];

    /**
     * Cet objet gère la connexion et les traitements de la base de données
     * Quelques fonctions servent à vérifier ou protéger les données
     *
     */
    public function __construct() {
        $pdo_type = (isset(config::$_PDO_type) ? config::$_PDO_type : "mysql");
        switch ($pdo_type) {
            case "sqlite":
                $file = "class/entity/" . config::$_PDO_dbname . ".sqlite";
                if (!file_exists($file) and file_exists("../" . $file)) {
                    $file = "../" . $file;
                }
                $this->_pdo = new PDO("sqlite:$file");
                $this->_pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_WARNING);
                break;
            case "mysql":
            default:
                try {
                    $this->_pdo = new PDO("mysql:host=" . config::$_PDO_host . ";dbname=" . config::$_PDO_dbname, config::$_PDO_login, config::$_PDO_psw);
                } catch (PDOException $PDOe) {
                    if ($PDOe->getCode() == 1049) {
                        (new PDO("mysql:host=" . config::$_PDO_host . ";", config::$_PDO_login, config::$_PDO_psw))->query("CREATE DATABASE IF NOT EXISTS " . self::ident(config::$_PDO_dbname, "mysql") . ";");
                        js::redir("");
                    } else {
                        try {
                            dwf_exception::throw_exception(601);
                        } catch (dwf_exception $e) {
                            dwf_exception::print_exception($e, "<p>" . utf8_encode($PDOe->getMessage()) . "</p>");
                            exit();
                        }
                    }
                }
                $this->query("SET NAMES UTF8;");
                break;
        }
    }

    /**
     * Cette fonction sert à sécuriser une variable destinée à être enregistrée en base de données 
     * contre les attaques SQL et JavaScript.
     * Cette méthode n'est plus utilisée par query() ni fetch() (requêtes préparées PDO).
     * 
     * @deprecated since version 21.23.08 remplacé par la méthode static bdd:p(), elle-même dépréciée (voir bdd::p())
     * @deprecated Ne protège pas des injections SQL actuelles utilisez bdd::query() / bdd::fetch().
     * @param string $var variable à protégée
     * @return string variable protégé
     */
    public function protect_var($var) {
        return self::p($var);
    }

    /**
     * Cette fonction sert à sécuriser une variable destinée à être enregistrée en base de données 
     * contre les attaques SQL et JavaScript.
     * Elle n'est plus utilisée par les méthodes query() et fetch(), qui s'appuient sur les requêtes préparées PDO.
     * L'échappement HTML doit être réalisé à l'affichage.
     * 
     * @deprecated Ne protège pas des injections SQL actuelles utilisez bdd::query() / bdd::fetch().
     * @param string $var variable à protégée
     * @return string variable protégé
     */
    public static function p($var) {
        return addslashes(htmlspecialchars(htmlspecialchars_decode($var), ENT_NOQUOTES));
    }

    /**
     * Cette fonction supprime les protections de la fonction protect_var() afin que la variable puisse être 
     * reexploitée sans problème.
     * 
     * @deprecated since version 21.23.08 remplacé par la méthode static bdd:up()
     * @param string $var variable à afficher
     * @return string variable affichée
     */
    public function unprotect_var($var) {
        return stripcslashes($var);
    }

    /**
     * Cette fonction supprime les protections de la fonction p() afin que la variable puisse être 
     * reexploitée sans problème.
     * 
     * @deprecated Cette méthode n'est plus utilisée par le framework. Conservée pour compatibilité.
     * @param string $var variable à afficher
     * @return string variable affichée
     */
    public static function up($var) {
        return stripcslashes($var);
    }

    /**
     * Valide un identifiant SQL (nom de table ou de colonne) et le retourne délimité selon le moteur.
     * Un identifiant ne pouvant pas être lié à une requête préparée, il est validé strictement
     * (/^[A-Za-z_][A-Za-z0-9_]*$/, 64 caractères maximum) puis entouré de backticks (MySQL) ou de guillemets doubles (SQLite).
     * 
     * @param string $name Nom de table ou de colonne
     * @param string $driver Moteur ("mysql" ou "sqlite"), celui de la configuration par défaut
     * @return string Identifiant validé et délimité
     * @throws InvalidArgumentException Si l'identifiant est invalide
     */
    public static function ident($name, $driver = "") {
        if (!is_string($name) or strlen($name) > 64 or !preg_match('/^[A-Za-z_][A-Za-z0-9_]*$/', $name)) {
            throw new InvalidArgumentException("Identifiant SQL invalide");
        }
        if (empty($driver)) {
            $driver = (isset(config::$_PDO_type) ? config::$_PDO_type : "mysql");
        }
        return ($driver === "sqlite" ? '"' . $name . '"' : "`" . $name . "`");
    }

    /**
     * Retourne les mots d'une requête SQL en minuscules, hors littéraux, identifiants délimités et commentaires.
     * 
     * @param string $statement Requête SQL
     * @return array|null Mots de la requête, null si l'analyse échoue
     */
    private function sql_words($statement) {
        $sqlite = (isset(config::$_PDO_type) and config::$_PDO_type == "sqlite");
        $backslash = ($sqlite ? "" : "\\\\.|");
        $char = ($sqlite ? "[^']" : "[^'\\\\]");
        $pattern = "/'(?:{$backslash}{$char}|'')*'|\"(?:[^\"]|\"\")*\"|`[^`]*`|--[^\n]*|#[^\n]*|\/\*.*?\*\//s";
        $clean = preg_replace($pattern, " ", $statement);
        if (!is_string($clean)) {
            return null;
        }
        return preg_split("/[^a-z0-9_]+/", strtolower($clean), -1, PREG_SPLIT_NO_EMPTY);
    }

    /**
     * Indique si la requête contient le mot-clé SELECT (hors littéraux, identifiants délimités et commentaires).
     * Une colonne "selected" ou une donnée contenant "select" ne sont donc pas détectées.
     * 
     * @param string $statement Requête SQL
     * @return bool SELECT présent (true en cas d'échec de l'analyse, par prudence)
     */
    private function has_select($statement) {
        $words = $this->sql_words($statement);
        return ($words === null or in_array("select", $words, true));
    }

    /**
     * Indique si la requête est une lecture : elle commence par SELECT, SHOW, PRAGMA, EXPLAIN, DESCRIBE ou VALUES, 
     * ou par WITH sans instruction d'écriture (insert, update, delete, replace).
     * 
     * @param string $statement Requête SQL
     * @return bool Requête de lecture
     */
    private function is_read($statement) {
        $words = $this->sql_words($statement);
        if (empty($words)) {
            return false;
        }
        if (in_array($words[0], ["select", "show", "pragma", "explain", "describe", "values"], true)) {
            return true;
        }
        return ($words[0] === "with" and in_array("select", $words, true) and !array_intersect($words, ["insert", "update", "delete", "replace"]));
    }

    /**
     * Vérifie la validité d'une adresse mail
     * 
     * @param string $email email à vérifier
     * @return boolean adresse valide : true/false
     */
    public function verif_email($email) {
        return boolval(filter_var($email, FILTER_VALIDATE_EMAIL));
    }

    /**
     * ATTENTION : cette fonction a été créée temporairement en attendant la refonte
     * de entity_generator.class.php (qui a été faite en version 21.18.03 afin de gérer proprement des JSON en base de données)
     * cette fonction sera supprimée dans la version 21.18.04 de DWF !
     * 
     * Convertit un json provenant de la base de données en tableau
     * 
     * @param string $json json provenant de la base de données
     * @return array Tableau de données
     */
    public function json_decode($json) {
        return json_decode(strtr($json, ["&quot;" => '"']), true);
    }

    /**
     * Exécute une requête type update, insert ou delete.
     * Pour plus de sécurité, les requêtes sont préparées (paramètres PDO). L'échappement HTML se fait à l'affichage.
     *
     * @param string|statement $statement requête SQL
     * @param array $params paramètres à associer dans la requête préparé exemple : ":id"=>$id
     */
    public function query($statement, $params = []) {
        self::$_debug["nb_req"]++;
        self::$_debug["statements"][] = ["req" => $statement, "trace" => (new dwf_exception("Trace", 700))->getTraceAsString()];
        if (isset(config::$_PDO_type) and config::$_PDO_type == "sqlite") {
            $statement = $this->mysql_to_sqlite($statement);
        }        
        list($statement, $params) = $this->params_filter($statement, $params);
        (!$this->has_select($statement) ? true : dwf_exception::throw_exception(603, ["__m__" => "query", "__statement__" => $statement]));
        ($query = $this->_pdo->prepare($statement))->execute($params) ? true : dwf_exception::throw_exception(602, ["__statement__" => $statement]);
        self::$_debug["memory"] += ((memory_get_usage() - self::$_debug["memory"]));
        return (strstr(strtolower($statement), "insert")) ? $this->_pdo->lastInsertId() : false;
    }

    /**
     * Exécute une requête type select et renvoie un tableau à deux dimensions contenant les données.     * 
     * Pour plus de sécurité, les requêtes sont préparées (paramètres PDO). L'échappement HTML se fait à l'affichage.
     * 
     * @param string|statement $statement requête SQL
     * @param array $params paramètres à associer dans la requête préparé exemple : ":id"=>$id
     * @return array tableau à deux dimensions contenant les données 
     */
    public function fetch($statement, $params = []) {
        self::$_debug["nb_req"]++;
        self::$_debug["statements"][] = ["req" => $statement, "trace" => (new dwf_exception("Trace"))->getTraceAsString()];
        if (isset(config::$_PDO_type) and config::$_PDO_type == "sqlite") {
            $statement = $this->mysql_to_sqlite($statement);
        }
        list($statement, $params) = $this->params_filter($statement, $params);
        ($this->is_read($statement) ? true : dwf_exception::throw_exception(603, ["__m__" => "query", "__statement__" => $statement]));
        (($query = $this->_pdo->prepare($statement))->execute($params) ? true : dwf_exception::throw_exception(602, ["__statement__" => $statement]));
        self::$_debug["memory"] += ((memory_get_usage() - self::$_debug["memory"]));
        return $query->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Démarre une transaction PDO
     * @return bool Succès
     */
    public function begin_transaction() {
        return $this->_pdo->beginTransaction();
    }

    /**
     * Valide la transaction PDO en cours
     * @return bool Succès
     */
    public function commit() {
        return $this->_pdo->commit();
    }

    /**
     * Annule la transaction PDO en cours
     * @return bool Succès
     */
    public function rollback() {
        if ($this->_pdo->inTransaction()) {
            return $this->_pdo->rollBack();
        }
        return false;
    }

    /**
     * Indique si une transaction PDO est en cours
     * @return bool Transaction en cours ou non
     */
    public function inTransaction() {
        return $this->_pdo->inTransaction();
    }

    /**
     * Filtre les paramètres à utiliser dans une requête préparée
     *
     * @param string $statement La requête avec des marqueurs de paramètres
     * @param array $params Les paramètres à filtrer
     * @return array la requete et les paramètres filtrés
     */
    private function params_filter($statement, $params) {
        preg_match_all("/:([a-zA-Z0-9_]+)/", $statement, $matches);
        $params = array_intersect_key($params, array_flip($matches[0]));
        foreach ($params as $marqueur => $param) {
            if (is_array($param)) {
                unset($params[$marqueur]);
                $marqueurs = [];
                foreach ($param as $i => $value) {
                    $marqueurs[] = $m = "{$marqueur}_{$i}";
                    $params[$m] = $value;
                }
                $statement = strtr($statement, [$marqueur => implode(",", $marqueurs)]);
            }
        }
        return [$statement, $params];
    }

    /**
     * Cette fonction permet de formater les requêtes initialement prévues pour MySQL en requêtes pour SQLite
     * @param string $statement Requête MySQL
     * @return string Requête SQLite
     */
    private function mysql_to_sqlite($statement) {
        $statement = strtr($statement, [
            "`" => "",
            "\'" => "&apos;",
            "id int(11) NOT NULL AUTO_INCREMENT" => "id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT",
            "AUTO_INCREMENT" => "AUTOINCREMENT",
            "int(11)" => "INTEGER",
            "PRIMARY KEY (id) " => "",
            "ENGINE=InnoDB DEFAULT CHARSET=utf8 AUTO_INCREMENT=1" => "",
        ]);
        $statement = strtr($statement, [
            "NULL, )" => "NULL)",
        ]);
        return $statement;
    }
}
