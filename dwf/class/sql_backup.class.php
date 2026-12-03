<?php

/**
 * Sauvegardes et restaurations de la base à partir des entités (fichier JSON Lines).
 * Les fichiers sont écrits dans dwf/backup/<nom du projet>/.
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class sql_backup {

    /**
     * Version du format de sauvegarde
     * @var int
     */
    const FORMAT_VERSION = 2;

    /**
     * Expression régulière des identifiants SQL acceptés
     * @var string
     */
    const IDENT_REGEX = '/^[A-Za-z_][A-Za-z0-9_]*$/';

    /**
     * Taille des lots de lignes
     * @var int
     */
    private $_batch = 500;

    /**
     * Sauvegardes et restaurations de la base à partir des entités
     */
    public function __construct() {
        
    }

    /**
     * Retourne le dossier dwf/backup/<nom du projet>/ (créé en 0700 si besoin).
     * @return string|false Chemin du dossier, ou false en cas d'échec
     * @throws InvalidArgumentException Si le nom du projet est invalide
     */
    public function get_backup_dir() {
        $root = realpath(getcwd());
        if ($root === false) {
            $root = getcwd();
        }
        if (empty($root)) {
            dwf_exception::warning_exception(0, ["msg" => "sql_backup : impossible de déterminer le chemin du projet."]);
            return false;
        }
        $name = basename(str_replace("\\", "/", $root));
        if (!is_string($name) or $name === "" or $name === "." or str_contains($name, "..") or !preg_match('/^[A-Za-z0-9_.-]+$/', $name)) {
            throw new InvalidArgumentException("Nom de projet invalide pour sql_backup");
        }
        $base = dirname(__DIR__) . "/backup";
        $dir = $base . "/" . $name;
        if (!$this->ensure_dir($base) or !$this->ensure_dir($dir)) {
            return false;
        }
        return $dir;
    }

    /**
     * Crée une sauvegarde dans dwf/backup/<nom du projet>/.
     * @param boolean $compress Compresser en gzip (false par défaut)
     * @return string|false Chemin du fichier créé, ou false en cas d'échec
     */
    public function backup($compress = false) {
        $dir = $this->get_backup_dir();
        if ($dir === false) {
            return false;
        }
        return $this->backup_to_path($dir, $compress);
    }

    /**
     * Crée une sauvegarde dans le dossier passé en paramètre.
     * @param string $path Dossier de destination (sans slash final)
     * @param boolean $compress Compresser en gzip (false par défaut)
     * @return string|false Chemin du fichier créé, ou false en cas d'échec
     */
    public function backup_to_path($path, $compress = false) {
        if (empty($path) or !is_string($path)) {
            return false;
        }
        $path = rtrim($path, "/\\");
        if (!$this->ensure_dir($path)) {
            return false;
        }
        $backup_root = realpath(dirname(__DIR__) . "/backup");
        $real_path = realpath($path);
        $in_dwf_backup = ($backup_root !== false and $real_path !== false and str_starts_with(str_replace("\\", "/", $real_path), str_replace("\\", "/", $backup_root)));
        if (!$in_dwf_backup and !file_exists($path . "/.htaccess")) {
            file_put_contents($path . "/.htaccess", "Require all denied\n");
            dwf_exception::check_file_writed($path . "/.htaccess");
        }
        $prefix = (!empty(config::$_prefix) ? config::$_prefix : "dwf");
        $base = $path . "/" . $prefix . "_" . date("Y.m.d_His");
        $name = $base . ".jsonl";
        $i = 1;
        while (file_exists($name) or file_exists($name . ".gz")) {
            $name = $base . "-" . $i . ".jsonl";
            $i++;
        }
        $content = $this->get_dump();
        if ($content === false) {
            dwf_exception::warning_exception(0, ["msg" => "sql_backup : aucune table à exporter."]);
            return false;
        }
        $written = $this->write_atomic($name, $content, $compress);
        if ($written === false) {
            dwf_exception::warning_exception(0, ["msg" => "sql_backup : l'écriture de la sauvegarde a échoué."]);
            return false;
        }
        dwf_exception::check_file_writed($written);
        return $written;
    }

    /**
     * Crée une sauvegarde et l'envoie sur un serveur FTP (le fichier local est conservé).
     * @param string $dir Dossier de destination sur le FTP
     * @param string $host Hôte du FTP
     * @param string $login Login du FTP
     * @param string $psw Mot de passe du FTP
     * @param boolean $ssl Utiliser FTPS (false par défaut)
     * @return string|false Chemin du fichier local, ou false en cas d'échec
     */
    public function backup_to_ftp($dir, $host, $login, $psw, $ssl = false) {
        $local = $this->backup(false);
        if ($local === false or !file_exists($local)) {
            return false;
        }
        $ftp = ($ssl ? ftp_ssl_connect($host) : ftp_connect($host));
        if (!$ftp or !ftp_login($ftp, $login, $psw)) {
            return false;
        }
        if (!@ftp_chdir($ftp, $dir)) {
            ftp_mkdir($ftp, $dir);
            ftp_chdir($ftp, $dir);
        }
        $ok = ftp_put($ftp, basename($local), $local, FTP_BINARY);
        ftp_close($ftp);
        return ($ok ? $local : false);
    }

    /**
     * Restaure une sauvegarde (.jsonl ou .jsonl.gz), en CLI uniquement, dans une transaction.
     * @param string $file Chemin du fichier de sauvegarde
     * @return boolean Succès
     */
    public function restore($file) {
        if (php_sapi_name() !== "cli") {
            dwf_exception::warning_exception(0, ["msg" => "sql_backup::restore() doit être appelée en CLI."]);
            return false;
        }
        if (empty($file) or !is_string($file) or !is_file($file)) {
            dwf_exception::warning_exception(0, ["msg" => "sql_backup : fichier de restauration introuvable."]);
            return false;
        }
        $lines = $this->read_lines($file);
        if ($lines === false or count($lines) < 1) {
            dwf_exception::warning_exception(0, ["msg" => "sql_backup : sauvegarde vide ou illisible."]);
            return false;
        }
        $bdd = application::$_bdd;
        $started = false;
        try {
            $header = json_decode(array_shift($lines), true, 512, JSON_THROW_ON_ERROR);
            if (!is_array($header) or ($header["format"] ?? "") !== "dwf-sql_backup" or (int) ($header["version"] ?? 0) !== self::FORMAT_VERSION) {
                throw new Exception("format de sauvegarde inconnu");
            }
            if (($header["engine"] ?? "") !== $this->get_engine()) {
                throw new Exception("la sauvegarde provient d'un moteur " . ($header["engine"] ?? "?") . " et la base courante est " . $this->get_engine());
            }
            $tables = [];
            $started = $bdd->begin_transaction();
            foreach ($lines as $line) {
                if (trim($line) === "") {
                    continue;
                }
                $item = json_decode($line, true, 512, JSON_THROW_ON_ERROR);
                $type = (is_array($item) ? ($item["type"] ?? "") : "");
                if ($type === "table") {
                    $table = $this->check_ident($item["name"] ?? "");
                    $columns = $this->check_columns($item["columns"] ?? []);
                    $create = $this->check_create($item["create"] ?? "", $table);
                    $bdd->query("DROP TABLE IF EXISTS " . $this->quote_ident($table));
                    $bdd->query($create);
                    $real = $this->get_columns($table);
                    foreach ($columns as $col) {
                        if (!in_array($col, $real, true)) {
                            throw new Exception("colonne {$col} absente de la table {$table} recréée");
                        }
                    }
                    $tables[$table] = $columns;
                } elseif ($type === "rows") {
                    $table = $this->check_ident($item["table"] ?? "");
                    if (!isset($tables[$table])) {
                        throw new Exception("données de la table {$table} sans structure préalable");
                    }
                    $this->insert_rows($table, $tables[$table], $item["rows"] ?? []);
                } else {
                    throw new Exception("ligne de sauvegarde inconnue");
                }
            }
            if ($started) {
                $bdd->commit();
            }
            return true;
        } catch (Throwable $e) {
            if ($started or $bdd->inTransaction()) {
                $bdd->rollback();
            }
            dwf_exception::warning_exception(0, ["msg" => "sql_backup : restauration annulée (" . $e->getMessage() . ")."]);
            return false;
        }
    }

    /**
     * Réinsère des lignes par requêtes préparées (paramètres liés).
     * @param string $table Nom de table validé
     * @param array $columns Noms de colonnes validés
     * @param array $rows Lignes dans l'ordre des colonnes
     */
    private function insert_rows($table, $columns, $rows) {
        if (!is_array($rows)) {
            throw new Exception("lot de données invalide pour la table {$table}");
        }
        $markers = [];
        foreach (array_keys($columns) as $i) {
            $markers[] = ":p" . $i;
        }
        $statement = "INSERT INTO " . $this->quote_ident($table) . " (" . implode(", ", array_map([$this, "quote_ident"], $columns)) . ") VALUES (" . implode(", ", $markers) . ")";
        foreach ($rows as $row) {
            if (!is_array($row) or count($row) !== count($columns)) {
                throw new Exception("ligne invalide pour la table {$table}");
            }
            $params = [];
            foreach (array_values($row) as $i => $value) {
                if (is_array($value) or is_object($value)) {
                    throw new Exception("valeur non scalaire pour la table {$table}");
                }
                $params[":p" . $i] = $value;
            }
            application::$_bdd->query($statement, $params);
        }
    }

    /**
     * Construit le contenu de la sauvegarde (JSON Lines).
     * @return string|false Contenu, ou false si aucune table
     */
    private function get_dump() {
        $flags = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR | JSON_INVALID_UTF8_SUBSTITUTE;
        $lines = [json_encode([
                "format" => "dwf-sql_backup",
                "version" => self::FORMAT_VERSION,
                "engine" => $this->get_engine(),
                "prefix" => (string) (config::$_prefix ?? ""),
                "date" => date("Y-m-d H:i:s"),
                    ], $flags)];
        $count_tables = 0;
        foreach ($this->list_entities() as $entity) {
            $table = $this->check_ident($entity);
            if (!$this->table_exists($table)) {
                continue;
            }
            $columns = $this->get_columns($table);
            if (count($columns) === 0) {
                continue;
            }
            $create = $this->get_create_sql($table, $entity);
            if ($create === false) {
                continue;
            }
            $count_tables++;
            $lines[] = json_encode(["type" => "table", "name" => $table, "columns" => $columns, "create" => $create], $flags);
            $order = (in_array("id", $columns, true) ? " ORDER BY " . $this->quote_ident("id") : "");
            $col_sql = implode(", ", array_map([$this, "quote_ident"], $columns));
            $offset = 0;
            do {
                $rows = application::$_bdd->fetch("SELECT " . $col_sql . " FROM " . $this->quote_ident($table) . $order . " LIMIT " . (int) $this->_batch . " OFFSET " . (int) $offset);
                $offset += (int) $this->_batch;
                if (!empty($rows)) {
                    $batch = [];
                    foreach ($rows as $row) {
                        $batch[] = array_values($row);
                    }
                    $lines[] = json_encode(["type" => "rows", "table" => $table, "rows" => $batch], $flags);
                }
            } while (!empty($rows) and count($rows) === (int) $this->_batch);
        }
        return ($count_tables > 0 ? implode("\n", $lines) . "\n" : false);
    }

    /**
     * Retourne le moteur PDO courant (mysql ou sqlite).
     * @return string
     */
    private function get_engine() {
        return ((isset(config::$_PDO_type) and config::$_PDO_type === "sqlite") ? "sqlite" : "mysql");
    }

    /**
     * Liste les classes d'entités du projet (class/entity/*.class.php).
     * @return array Noms de classes
     */
    private function list_entities() {
        $entities = [];
        foreach (glob("class/entity/*.class.php") ?: [] as $file) {
            $entity = basename($file, ".class.php");
            if ($entity === "index" or !preg_match(self::IDENT_REGEX, $entity)) {
                continue;
            }
            if (!class_exists($entity, false)) {
                include_once $file;
            }
            if (class_exists($entity) and method_exists($entity, "get_structure")) {
                $entities[] = $entity;
            }
        }
        return $entities;
    }

    /**
     * Indique si la table existe dans la base courante.
     * @param string $table Nom de la table (validé)
     * @return bool
     */
    private function table_exists($table) {
        if ($this->get_engine() === "sqlite") {
            $rows = application::$_bdd->fetch("SELECT name FROM sqlite_master WHERE type = :type AND name = :name", [":type" => "table", ":name" => $table]);
        } else {
            $rows = application::$_bdd->fetch("SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = :s AND TABLE_NAME = :n", [":s" => config::$_PDO_dbname, ":n" => $table]);
        }
        return !empty($rows);
    }

    /**
     * Retourne les colonnes réelles d'une table, après validation.
     * @param string $table Nom de la table (validé)
     * @return array Noms de colonnes
     */
    private function get_columns($table) {
        if ($this->get_engine() === "sqlite") {
            $rows = application::$_bdd->fetch("SELECT name FROM pragma_table_info(:t)", [":t" => $table]);
            $key = "name";
        } else {
            $rows = application::$_bdd->fetch("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = :s AND TABLE_NAME = :t ORDER BY ORDINAL_POSITION", [":s" => config::$_PDO_dbname, ":t" => $table]);
            $key = "COLUMN_NAME";
        }
        $columns = [];
        foreach ($rows as $row) {
            $columns[] = $this->check_ident((string) ($row[$key] ?? ""));
        }
        return $columns;
    }

    /**
     * Retourne l'instruction CREATE TABLE (lue en SQLite, reconstruite depuis l'entité en MySQL).
     * @param string $table Nom de la table (validé)
     * @param string $entity Classe d'entité
     * @return string|false Instruction CREATE TABLE
     */
    private function get_create_sql($table, $entity) {
        if ($this->get_engine() === "sqlite") {
            $rows = application::$_bdd->fetch("SELECT sql FROM sqlite_master WHERE type = :type AND name = :name", [":type" => "table", ":name" => $table]);
            return (!empty($rows[0]["sql"]) ? rtrim($rows[0]["sql"], " \t\n\r;") : false);
        }
        $parts = [$this->quote_ident("id") . " int(11) NOT NULL AUTO_INCREMENT"];
        foreach ($entity::get_structure() as $s) {
            $col = $this->check_ident((string) $s[0]);
            if ($col === "id") {
                continue;
            }
            $type = (in_array($s[1], ["string", "mail", "array", "password", "psw"], true) ? "text" : "int(11)");
            $parts[] = $this->quote_ident($col) . " " . $type . " NOT NULL";
        }
        $parts[] = "PRIMARY KEY (" . $this->quote_ident("id") . ")";
        return "CREATE TABLE " . $this->quote_ident($table) . " (" . implode(", ", $parts) . ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
    }

    /**
     * Vérifie qu'une instruction CREATE TABLE crée uniquement la table attendue.
     * @param string $create Instruction
     * @param string $table Nom de table attendu (validé)
     * @return string Instruction vérifiée
     */
    private function check_create($create, $table) {
        if (!is_string($create) or $create === "" or str_contains($create, ";") or str_contains($create, "--") or str_contains($create, "/*")) {
            throw new Exception("instruction CREATE TABLE invalide pour {$table}");
        }
        if (!preg_match('/^CREATE TABLE\s+(?:IF NOT EXISTS\s+)?[`"]?([A-Za-z_][A-Za-z0-9_]*)[`"]?\s*\(/i', $create, $m) or $m[1] !== $table) {
            throw new Exception("instruction CREATE TABLE inattendue pour {$table}");
        }
        return $create;
    }

    /**
     * Valide une liste de colonnes.
     * @param array $columns Colonnes
     * @return array Colonnes validées
     */
    private function check_columns($columns) {
        if (!is_array($columns) or count($columns) === 0) {
            throw new Exception("liste de colonnes invalide");
        }
        $out = [];
        foreach ($columns as $col) {
            $out[] = $this->check_ident((string) $col);
        }
        if (count(array_unique($out)) !== count($out)) {
            throw new Exception("colonnes en double");
        }
        return $out;
    }

    /**
     * Valide un identifiant SQL (table ou colonne).
     * @param string $name Identifiant
     * @return string Identifiant validé
     */
    private function check_ident($name) {
        if (!is_string($name) or strlen($name) > 64 or !preg_match(self::IDENT_REGEX, $name)) {
            throw new Exception("identifiant SQL refusé : " . (is_string($name) ? substr($name, 0, 64) : gettype($name)));
        }
        return $name;
    }

    /**
     * Entoure un identifiant validé du délimiteur du moteur.
     * @param string $name Identifiant
     * @return string Identifiant délimité
     */
    private function quote_ident($name) {
        $name = $this->check_ident($name);
        return ($this->get_engine() === "sqlite" ? '"' . $name . '"' : "`" . $name . "`");
    }

    /**
     * Crée un dossier en 0700 s'il n'existe pas, ou vérifie qu'il est inscriptible.
     * @param string $dir Chemin
     * @return bool
     */
    private function ensure_dir($dir) {
        if (!file_exists($dir)) {
            if (!@mkdir($dir, 0700, true)) {
                dwf_exception::warning_exception(0, ["msg" => "sql_backup : impossible de créer le dossier " . $dir . "."]);
                return false;
            }
            @chmod($dir, 0700);
        }
        if (!is_dir($dir) or !is_writable($dir)) {
            dwf_exception::warning_exception(0, ["msg" => "sql_backup : le dossier " . $dir . " n'est pas inscriptible."]);
            return false;
        }
        return true;
    }

    /**
     * Écrit la sauvegarde de façon atomique, avec compression gzip optionnelle.
     * @param string $name Chemin du fichier .jsonl (sans .gz)
     * @param string $content Contenu
     * @param boolean $compress Compresser en gzip
     * @return string|false Chemin final, ou false
     */
    private function write_atomic($name, $content, $compress) {
        $dest = (!empty($compress) ? $name . ".gz" : $name);
        $tmp = $dest . ".tmp." . getmypid();
        $data = (!empty($compress) ? gzencode($content, 9) : $content);
        if ($data === false or file_put_contents($tmp, $data) === false) {
            @unlink($tmp);
            return false;
        }
        @chmod($tmp, 0600);
        if (!@rename($tmp, $dest)) {
            @unlink($tmp);
            return false;
        }
        return $dest;
    }

    /**
     * Lit une sauvegarde (.jsonl ou .jsonl.gz) et retourne ses lignes.
     * @param string $file Chemin
     * @return array|false Lignes
     */
    private function read_lines($file) {
        $data = @file_get_contents($file);
        if ($data === false) {
            return false;
        }
        if (str_ends_with(strtolower($file), ".gz")) {
            $data = @gzdecode($data);
            if ($data === false) {
                return false;
            }
        }
        return array_values(array_filter(explode("\n", $data), function ($l) {
                    return trim($l) !== "";
                }));
    }

}
