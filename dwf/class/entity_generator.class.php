<?php

/**
 * Génère les entités (interface entre la base de données et le code).
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class entity_generator {

    /**
     * Types scalaires acceptés (tout autre type est une relation vers une entité existante)
     * @var array
     */
    const SCALAR_TYPES = ["int", "integer", "bool", "boolean", "string", "mail", "psw", "password", "array"];

    /**
     * Mots réservés SQL (MySQL et SQLite) refusés comme nom de table
     * @var array
     */
    const RESERVED_SQL = ["add", "all", "alter", "analyze", "and", "as", "asc", "attach", "autoincrement", "begin", "between", "by", "case", "cast", "check", "collate", "column", "commit", "constraint", "create", "cross", "current_date", "current_time", "current_timestamp", "database", "default", "delete", "desc", "describe", "detach", "distinct", "drop", "else", "end", "escape", "except", "exists", "explain", "foreign", "from", "full", "glob", "grant", "group", "having", "if", "in", "index", "inner", "insert", "intersect", "into", "is", "join", "key", "kill", "left", "like", "limit", "load", "lock", "match", "natural", "not", "null", "offset", "on", "or", "order", "outer", "pragma", "primary", "references", "regexp", "release", "rename", "replace", "revoke", "right", "rlike", "rollback", "schema", "select", "set", "show", "table", "then", "to", "transaction", "trigger", "truncate", "union", "unique", "unlock", "update", "use", "using", "vacuum", "values", "view", "when", "where", "with"];

    /**
     * Mots réservés PHP refusés comme nom de table (nom de classe)
     * @var array
     */
    const RESERVED_PHP = ["abstract", "and", "array", "as", "bool", "break", "callable", "case", "catch", "class", "clone", "const", "continue", "declare", "default", "die", "do", "echo", "else", "elseif", "empty", "enddeclare", "endfor", "endforeach", "endif", "endswitch", "endwhile", "enum", "eval", "exit", "extends", "false", "final", "finally", "float", "fn", "for", "foreach", "function", "global", "goto", "if", "implements", "include", "include_once", "instanceof", "insteadof", "int", "interface", "isset", "iterable", "list", "match", "mixed", "namespace", "never", "new", "null", "object", "or", "parent", "print", "private", "protected", "public", "readonly", "require", "require_once", "return", "self", "static", "string", "switch", "throw", "trait", "true", "try", "unset", "use", "var", "void", "while", "xor", "yield"];

    /**
     * Noms de colonnes en conflit avec le code généré
     * @var array
     */
    const RESERVED_COLUMNS = ["this", "this_was_modified", "this_was_delete", "entity_memento"];

    /**
     * Colonnes de la table (validées)
     * @var array
     */
    private static $_data;

    /**
     * Nom de la table et de la classe (validé)
     * @var string
     */
    private static $_table;

    /**
     * Génère une entité à partir de la structure de sa table.
     * @param array $data Colonnes : [[nom, type, clé primaire], ...]
     * @param string $table Nom de la table (et de la classe)
     * @param boolean $overwrite Écraser l'entité existante
     * @param boolean $create_table Créer la table en base
     * @throws InvalidArgumentException Si un nom ou un type est invalide (rien n'est écrit)
     */
    public function __construct($data, $table, $overwrite = false, $create_table = true) {
        self::$_table = self::check_table($table);
        self::$_data = self::check_data($data, self::$_table, []);
        self::create_class_file(self::get_class(), $overwrite);
        if ($create_table) {
            application::$_bdd->query(self::create_sql_table());
        }
    }

    /**
     * Génère plusieurs entités.
     * @param array $datas Colonnes par table : [table => [[nom, type, clé primaire], ...], ...]
     * @param boolean $overwrite Écraser les entités existantes
     * @param boolean $create_table Créer les tables en base
     * @throws InvalidArgumentException Si un nom ou un type est invalide (rien n'est écrit)
     */
    public static function generate($datas, $overwrite = false, $create_table = true) {
        $checked = [];
        $known = array_map("strval", array_keys($datas));
        foreach ($datas as $table => $data) {
            $table = self::check_table((string) $table);
            $checked[$table] = self::check_data($data, $table, $known);
        }
        foreach ($checked as $table => $data) {
            self::$_data = $data;
            self::$_table = $table;
            self::create_class_file(self::get_class(), $overwrite);
            if ($create_table) {
                application::$_bdd->query(self::create_sql_table());
            }
        }
    }

    /**
     * Valide un nom de table (identifiant SQL et nom de classe PHP).
     * @param string $table Nom de la table
     * @return string Nom validé
     * @throws InvalidArgumentException Si le nom est invalide
     */
    private static function check_table($table) {
        if (!is_string($table) or strlen($table) > 64 or !preg_match('/^[A-Za-z_][A-Za-z0-9_]*$/', $table)) {
            throw new InvalidArgumentException("entity_generator : nom de table invalide");
        }
        $lower = strtolower($table);
        if (in_array($lower, self::RESERVED_SQL, true) or in_array($lower, self::RESERVED_PHP, true)) {
            throw new InvalidArgumentException("entity_generator : nom de table réservé : " . $table);
        }
        return $table;
    }

    /**
     * Valide les colonnes : noms, types et clés primaires.
     * @param array $data Colonnes : [[nom, type, clé primaire], ...]
     * @param string $table Nom de la table (validé)
     * @param array $known Tables générées dans le même lot
     * @return array Colonnes normalisées
     * @throws InvalidArgumentException Si un nom ou un type est invalide
     */
    private static function check_data($data, $table, $known) {
        if (!is_array($data) or count($data) === 0) {
            throw new InvalidArgumentException("entity_generator : structure vide ou invalide pour " . $table);
        }
        $out = [];
        $names = [];
        foreach ($data as $tuple) {
            if (!is_array($tuple) or !isset($tuple[0]) or !isset($tuple[1]) or !is_string($tuple[0]) or !is_string($tuple[1])) {
                throw new InvalidArgumentException("entity_generator : colonne invalide pour " . $table);
            }
            $name = $tuple[0];
            $type = $tuple[1];
            if (strlen($name) > 64 or !preg_match('/^[A-Za-z_][A-Za-z0-9_]*$/', $name) or in_array(strtolower($name), self::RESERVED_COLUMNS, true)) {
                throw new InvalidArgumentException("entity_generator : nom de colonne invalide : " . substr($name, 0, 64));
            }
            if (isset($names[strtolower($name)])) {
                throw new InvalidArgumentException("entity_generator : colonne en double : " . $name);
            }
            $names[strtolower($name)] = true;
            if (!in_array($type, self::SCALAR_TYPES, true)) {
                if (!self::is_relation_type($type, $table, $known)) {
                    throw new InvalidArgumentException("entity_generator : type inconnu pour la colonne " . $name . " : " . substr($type, 0, 64));
                }
            } elseif (strtolower($name) === "hash" and in_array($type, ["psw", "password"], true)) {
                throw new InvalidArgumentException("entity_generator : une colonne mot de passe ne peut pas s'appeler hash");
            }
            $out[] = [$name, $type, !empty($tuple[2])];
        }
        return $out;
    }

    /**
     * Indique si un type désigne une entité existante, la table elle-même ou une table du même lot.
     * @param string $type Type de la colonne
     * @param string $table Nom de la table (validé)
     * @param array $known Tables générées dans le même lot
     * @return bool
     */
    private static function is_relation_type($type, $table, $known) {
        if (strlen($type) > 64 or !preg_match('/^[A-Za-z_][A-Za-z0-9_]*$/', $type) or in_array(strtolower($type), self::RESERVED_PHP, true)) {
            return false;
        }
        return ($type === $table or in_array($type, $known, true) or is_file("class/entity/" . $type . ".class.php") or (class_exists($type) and method_exists($type, "get_from_id")));
    }

    /**
     * Retourne l'expression PHP qui délimite un identifiant selon le moteur (bdd::ident).
     * @param string $name Identifiant validé
     * @return string Expression PHP
     */
    private static function q($name) {
        return "bdd::ident('" . $name . "')";
    }

    /**
     * Génère le code PHP de la classe entité.
     * @return string Code de la classe
     */
    private static function get_class() {
        //génére la classe
        $class = '<?php' . PHP_EOL
                . '/** Entité de la table ' . self::$_table . PHP_EOL
                . '* @autor entity_generator by LEGAGNEUR Matthieu */' . PHP_EOL
                . 'class ' . self::$_table . ' {' . PHP_EOL;

        $tuple_construct = '';
        $p = '1__';
        $tuple_ajout = '';
        $tuple_etter = '';
        //check PK int id 
        if (
                self::$_data[0][0] != "id" and
                self::$_data[0][1] != "int" and
                !self::$_data[0][2]
        ) {
            $data = [];
            $data[] = ["id", "int", true];
            foreach (self::$_data as $tuple) {
                $data[] = $tuple;
            }
            self::$_data = $data;
        }
        foreach (self::$_data as $tuple) {
            //génére les attributs 
            $class .= '/** ' . $tuple[0] . ' ' . PHP_EOL
                    . '* @var ' . $tuple[1] . ' ' . $tuple[0] . ' */' . PHP_EOL
                    . 'private $_' . $tuple[0] . ';' . PHP_EOL;
            //génére le contenu du constructeur 
            if ($tuple[1] == "psw" or $tuple[1] == "password") {
                $tuple_construct .= '$this->set_' . $tuple[0] . '($data["' . $tuple[0] . '"],false);' . PHP_EOL;
            } else {
                $tuple_construct .= '$this->set_' . $tuple[0] . '($data["' . $tuple[0] . '"]);' . PHP_EOL;
            }
            if (!$tuple[2]) {
                $p .= ', $' . $tuple[0];
            }
            //génère les geteur avec leur type si besoin
            if (!(in_array($tuple[1], ['int', 'integer', 'bool', 'boolean', 'string', 'mail', 'psw', 'password', 'array']))) {
                $tuple_etter .= ' /** @return ' . $tuple[1] . ' */' . PHP_EOL;
            }
            $tuple_etter .= 'public function get_' . $tuple[0] . '() {' . PHP_EOL
                    . '    return $this->_' . $tuple[0] . ';' . PHP_EOL
                    . '}' . PHP_EOL;

            //génére les seteur
            $tuple_etter .= $tuple[2] ? 'private' : 'public';
            if ($tuple[1] == "psw" or $tuple[1] == "password") {
                $tuple_etter .= ' function set_' . $tuple[0] . '($' . $tuple[0] . ', $hash=true) {' . PHP_EOL;
            } else {
                $tuple_etter .= ' function set_' . $tuple[0] . '($' . $tuple[0] . ') {' . PHP_EOL;
            }
            switch ($tuple[1]) {
                case 'string':
                    $tuple_etter .= '$this->_' . $tuple[0] . ' = $' . $tuple[0] . ';' . PHP_EOL;
                    break;
                case 'int':
                case 'integer':
                    $tuple_etter .= '$this->_' . $tuple[0] . ' = (int) $' . $tuple[0] . ';' . PHP_EOL;
                    break;
                case 'bool':
                case 'boolean':
                    $tuple_etter .= '$this->_' . $tuple[0] . ' = ($' . $tuple[0] . '?1:0);' . PHP_EOL;
                    break;
                case 'mail':
                    $tuple_etter .= 'if (application::$_bdd->verif_email($' . $tuple[0] . ' )) { $this->_' . $tuple[0] . ' = $' . $tuple[0] . ';}' . PHP_EOL;
                    break;
                case 'psw':
                case 'password':
                    $tuple_etter .= '$this->_' . $tuple[0] . ' = ($hash?application::hash($' . $tuple[0] . ',true):$' . $tuple[0] . ');' . PHP_EOL;
                    break;
                case 'array':
                    $tuple_etter .= '$this->_' . $tuple[0] . ' = (is_array($' . $tuple[0] . ') ? $' . $tuple[0] . ': json_decode($' . $tuple[0] . ', true));' . PHP_EOL;
                    break;
                default:
                    $tuple_etter .= '$this->_' . $tuple[0] . ' = ' . $tuple[1] . '::get_from_id($' . $tuple[0] . ');' . PHP_EOL;
                    break;
            }
            $tuple_etter .= ' $this->_this_was_modified = true; }' . PHP_EOL;
        }
        $class .= "/** Indique si l'objet a été modifié ou non " . PHP_EOL
                . "* @var boolean Indique si l'objet a été modifié ou non */" . PHP_EOL
                . ' private $_this_was_modified;' . PHP_EOL;
        $class .= "/** Indique si l'objet a été supprimé ou non " . PHP_EOL
                . "* @var boolean Indique si l'objet a été supprimé ou non */" . PHP_EOL
                . 'private $_this_was_delete;' . PHP_EOL;
        $class .= "/** Memento des instances " . PHP_EOL
                . "* @var boolean Memento des instances */" . PHP_EOL
                . 'private static $_entity_memento=[];' . PHP_EOL;

        //génére le constructeur
        $class .= '/** Entité de la table ' . self::$_table . ' */' . PHP_EOL
                . 'public function __construct($data) { ' . PHP_EOL;
        $class .= $tuple_construct;
        $class .= '$this->_this_was_modified = false;' . PHP_EOL . ' }' . PHP_EOL;

        //génére la fonction statique ( static ) d'ajout
        $class .= '/** Ajoute une entrée en base de donnée */' . PHP_EOL
                . ' public static function ajout(';
        $class .= strtr($p, ['1__,' => '']) . ') { ' . PHP_EOL;
        $class .= $tuple_ajout;
        $cols = [];
        $marks = [];
        foreach (self::$_data as $tuple) {
            if (!$tuple[2]) {
                $cols[] = self::q($tuple[0]);
                $marks[] = ":" . $tuple[0];
            }
        }
        $class .= 'return self::get_from_id(application::$_bdd->query("INSERT INTO " . ' . self::q(self::$_table) . ' . " (" . ' . implode(' . ", " . ', $cols) . ' . ") VALUES(' . implode(', ', $marks) . ');",[' . PHP_EOL;

        $i = 0;
        while (isset(self::$_data[$i][0])) {
            if (!self::$_data[$i][2]) {
                $class .= '":' . self::$_data[$i][0] . '" => ';
                switch (self::$_data[$i][1]) {
                    case 'int':
                    case 'integer':
                        $class .= '(int) $' . self::$_data[$i][0];
                        break;
                    case 'bool':
                    case 'boolean':
                        $class .= '($' . self::$_data[$i][0] . '?1:0)';
                        break;
                    case 'mail':
                        $class .= 'filter_var($' . self::$_data[$i][0] . ', FILTER_VALIDATE_EMAIL)';
                        break;
                    case 'psw':
                    case 'password':
                        $class .= 'application::hash($' . self::$_data[$i][0] . ',true)';
                        break;
                    case 'array':
                        $class .= 'json_encode($' . self::$_data[$i][0] . ')';
                        break;
                    case 'string':
                        $class .= '$' . self::$_data[$i][0];
                        break;
                    default:
                        $class .= '(int) $' . self::$_data[$i][0];
                        break;
                }
                if (isset(self::$_data[$i + 1][0])) {
                    $class .= ', ';
                }
            }
            $i++;
        }

        $class .= '])); } ' . PHP_EOL;

        //génére la fonction statique ( static ) get_structure
        $class .= "/** Retourne la structure de l'entity au format json */" . PHP_EOL
                . 'public static function get_structure() {' . PHP_EOL
                . "    return json_decode(" . var_export(json_encode(self::$_data), true) . ", true);" . PHP_EOL
                . '}' . PHP_EOL;

        //génére la fonction statique ( static ) get_collection
        $class .= "/** Retourne le contenu de la table sous forme d'une collection */" . PHP_EOL
                . 'public static function get_collection($where = "", $params = []) {' . PHP_EOL
                . '    $col=[];' . PHP_EOL
                . '    foreach (' . self::$_table . '::get_table_array($where, $params) as $entity) {' . PHP_EOL
                . '        if ($entity != FALSE) {' . PHP_EOL
                . '            if (isset(self::$_entity_memento[$entity["id"]])) {' . PHP_EOL
                . '                $col[] = self::$_entity_memento[$entity["id"]];' . PHP_EOL
                . '            } else {' . PHP_EOL
                . '                $col[] = self::$_entity_memento[$entity["id"]] = new ' . self::$_table . '($entity);' . PHP_EOL
                . '            }' . PHP_EOL
                . '        }' . PHP_EOL
                . '    }' . PHP_EOL
                . '    return $col;' . PHP_EOL
                . '}' . PHP_EOL;

        //génére la fonction statique ( static ) get_table_array()
        $class .= "/** Retourne le contenu de la table sous forme d'un tableau a 2 dimensions */" . PHP_EOL
                . 'public static function get_table_array($where = "", $params = []) {' . PHP_EOL
                . '    $data = application::$_bdd->fetch("select * from " . ' . self::q(self::$_table) . ' . (!empty($where) ? " where " . $where : "") . ";", $params);' . PHP_EOL
                . '    $tuples_array = [];' . PHP_EOL
                . '    foreach (self::get_structure() as $s) {' . PHP_EOL
                . '        if ($s[1] == "array") {' . PHP_EOL
                . '            $tuples_array[] = $s[0];' . PHP_EOL
                . '        }' . PHP_EOL
                . '    }' . PHP_EOL
                . '    foreach ($data as $key => $value) {' . PHP_EOL
                . '        foreach ($tuples_array as $t) {' . PHP_EOL
                . '            $data[$key][$t] = json_decode(stripslashes($data[$key][$t]), true);' . PHP_EOL
                . '        }' . PHP_EOL
                . '    }' . PHP_EOL
                . '    return $data;' . PHP_EOL
                . '}' . PHP_EOL;

        //génére la fonction statique ( static ) get_table_ordored_array
        $class .= "/** Retourne le contenu de la table sous forme d'un tableau a 2 dimensions dont la clé est l'identifiant de l'entité " . PHP_EOL
                . '* ATTENTION, UTILISEZ DES REQUETES PREPAREES : where avec marqueurs (":param") et valeurs dans $params, jamais de valeur concaténée dans $where. */' . PHP_EOL
                . 'public static function get_table_ordored_array($where = "", $params = []) {' . PHP_EOL
                . '    $data = [];' . PHP_EOL
                . '    foreach (' . self::$_table . '::get_table_array($where, $params) as $value) {' . PHP_EOL
                . '        $data[$value["id"]] = $value;' . PHP_EOL
                . '        unset($data[$value["id"]]["id"]);' . PHP_EOL
                . '    }' . PHP_EOL
                . '    return $data;' . PHP_EOL
                . '}' . PHP_EOL;

        //génére la fonction statique ( static ) get_count()
        $class .= "/** Retourne le nombre d'entrées " . PHP_EOL
                . '* ATTENTION, UTILISEZ DES REQUETES PREPAREES : where avec marqueurs (":param") et valeurs dans $params, jamais de valeur concaténée dans $where. */' . PHP_EOL
                . 'public static function get_count($where = "", $params = [] ) {' . PHP_EOL
                . '    $data = application::$_bdd->fetch("select count(*) as count from " . ' . self::q(self::$_table) . ' . (!empty($where) ? " where " . $where : "") . ";", $params);' . PHP_EOL
                . '    return $data[0]["count"];' . PHP_EOL
                . '}' . PHP_EOL;

        //génére la fonction statique ( static ) get_from_id
        $class .= "/** Retourne une entité sous forme d'objet à partir de son identifiant " . PHP_EOL
                . '* @return ' . self::$_table . '|boolean */' . PHP_EOL
                . 'public static function get_from_id($id) {' . PHP_EOL
                . '    if (isset(self::$_entity_memento[$id])) {' . PHP_EOL
                . '        return self::$_entity_memento[$id];' . PHP_EOL
                . '    } else {' . PHP_EOL
                . '        $data = self::get_table_array("id=:id;", [":id" => (int) $id]);' . PHP_EOL
                . '        return ((isset($data[0]) and $data[0] != FALSE) ? self::$_entity_memento[$id]=new ' . self::$_table . '($data[0]) : false);' . PHP_EOL
                . '    }' . PHP_EOL
                . '}' . PHP_EOL;

        //génére la fonction statique ( static ) get_json_object
        $class .= "/** Retourne le contenu de la table sous forme d'un objet json (utile pour les services) " . PHP_EOL
                . '* ATTENTION, UTILISEZ DES REQUETES PREPAREES : where avec marqueurs (":param") et valeurs dans $params, jamais de valeur concaténée dans $where. ' . PHP_EOL
                . '* @return string Objet json */' . PHP_EOL
                . 'public static function get_json_object($where = "", $params = []) {' . PHP_EOL
                . '    return json_encode(' . self::$_table . '::get_table_ordored_array($where, $params));' . PHP_EOL
                . '}' . PHP_EOL;

        //génére la fonction statique ( static ) delete_by_id
        $class .= "/** Supprime l'entité*/" . PHP_EOL
                . 'public static function delete_by_id($id) {' . PHP_EOL
                . '    application::$_bdd->query("delete from " . ' . self::q(self::$_table) . ' . " where id=:id;", [":id" => (int) $id]);' . PHP_EOL
                . '}' . PHP_EOL;

        //génére la fonction de suppresion
        $class .= "/** Supprime l'entité à la fin du script*/" . PHP_EOL
                . 'public function delete() {' . PHP_EOL
                . '    $this->_this_was_delete=true;' . PHP_EOL
                . '}' . PHP_EOL;
        //génére la fonction de mise à jour
        $class .= "/** Met a jour l'entité dans la base de donnée*/" . PHP_EOL
                . 'public function update() { ' . PHP_EOL
                . 'if ($this->_this_was_modified and !$this->_this_was_delete) { ' . PHP_EOL
                . ' application::$_bdd->query("update " . ' . self::q(self::$_table) . ' . " set " . ';
        $sets = [];
        foreach (self::$_data as $tuple) {
            $sets[] = self::q($tuple[0]) . ' . " = :' . $tuple[0] . '"';
        }
        $class .= implode(' . ", " . ', $sets);
        $class .= ' . " where id=:id;",[":id" => $this->get_id(),';
        $i = 0;
        while (isset(self::$_data[$i][0])) {
            if (!self::$_data[$i][2]) {
                $class .= '":' . self::$_data[$i][0] . '" => ';
                switch (self::$_data[$i][1]) {
                    case 'int':
                    case 'integer':
                    case 'string':
                    case 'bool':
                    case 'boolean':
                    case 'mail':
                    case 'psw':
                    case 'password':
                        $class .= '$this->get_' . self::$_data[$i][0] . '()';
                        break;
                    case 'array':
                        $class .= 'json_encode($this->get_' . self::$_data[$i][0] . '())';
                        break;
                    default:
                        $class .= '$this->get_' . self::$_data[$i][0] . '()->get_id()';
                        break;
                }
                if (isset(self::$_data[$i + 1][0])) {
                    $class .= ', ';
                }
            }
            $i++;
        }
        $class .= ']);' . PHP_EOL
                . '    }' . PHP_EOL
                . '    if($this->_this_was_delete){' . PHP_EOL
                . '        self::delete_by_id($this->get_id());' . PHP_EOL
                . '    }' . PHP_EOL
                . '    $this->_this_was_modified=false;' . PHP_EOL
                . '}';

        //getter et setter
        $class .= $tuple_etter;

        //génére le destructeur
        $class .= ' public function __destruct() { ' . PHP_EOL
                . '     $this->update();' . PHP_EOL
                . ' }' . PHP_EOL
                . '}';
        return $class;
    }

    /**
     * Écrit l'entité générée dans class/entity (chemin confiné par realpath).
     * @param string $class Code de la classe
     * @param boolean $overwrite Écraser le fichier existant
     */
    private static function create_class_file($class, $overwrite) {
        if (!is_dir("class")) {
            return;
        }
        $dir = realpath("class/entity");
        if ($dir === false) {
            dwf_exception::warning_exception(0, ["msg" => "entity_generator : le dossier class/entity est introuvable."]);
            return;
        }
        $file = $dir . "/" . self::$_table . ".class.php";
        if (is_link($file)) {
            throw new RuntimeException("entity_generator : lien symbolique refusé dans class/entity");
        }
        if (file_exists($file)) {
            $real = realpath($file);
            if ($real === false or dirname($real) !== $dir) {
                throw new RuntimeException("entity_generator : fichier hors de class/entity refusé");
            }
            if ($overwrite) {
                unlink($file);
                self::write($file, $class);
            }
        } else {
            self::write($file, $class);
        }
    }

    /**
     * Écrit le fichier de l'entité.
     * @param string $file Chemin du fichier
     * @param string $class Contenu
     */
    private static function write($file, $class) {
        file_put_contents($file, $class, LOCK_EX);
        dwf_exception::check_file_writed($file);
    }

    /**
     * Retourne la requête CREATE TABLE de l'entité (identifiants délimités selon le moteur).
     * @return string Requête SQL
     */
    private static function create_sql_table() {
        $query = "CREATE TABLE IF NOT EXISTS " . bdd::ident(self::$_table) . " (id int(11) NOT NULL AUTO_INCREMENT, ";
        foreach (self::$_data as $tuple) {
            if ($tuple[0] != "id") {
                $type = (in_array($tuple[1], ["string", "mail", "array", "password", "psw"], true) ? "text" : "int(11)");
                $query .= bdd::ident($tuple[0]) . " " . $type . " NOT NULL, ";
            }
        }
        $query .= "PRIMARY KEY (id) ) ENGINE=InnoDB DEFAULT CHARSET=utf8 AUTO_INCREMENT=1;";
        return $query;
    }
}
