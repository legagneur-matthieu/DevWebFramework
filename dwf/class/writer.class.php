<?php

/**
 * Cette classe permet de gèrer un buffer a l'écriture de fichiers
 * 
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class writer extends singleton {

    /**
     * Buffer du writer
     * @var array Buffer du writer
     */
    private $_buffer = [];

    /**
     * Racine autorisée pour l'écriture des fichiers
     * @var string|false Racine autorisée pour l'écriture des fichiers
     */
    private $_root = false;

    /**
     * Cette classe permet de gèrer un buffer a l'écriture de fichiers
     * @param string|null $root Racine autorisée (le répertoire de travail courant par défaut)
     */
    public function __construct($root = null) {
        $this->set_root($root);
    }

    /**
     * Définit la racine autorisée pour l'écriture des fichiers
     * @param string|null $root Racine autorisée (le répertoire de travail courant par défaut)
     * @return $this
     */
    public function set_root($root = null) {
        $candidate = (($root === null or $root === "") ? getcwd() : $root);
        $resolved = realpath($candidate);
        if ($resolved !== false and is_dir($resolved)) {
            $this->_root = $this->normalize_path($resolved);
        } else {
            $cwd = realpath(getcwd());
            $this->_root = ($cwd !== false ? $this->normalize_path($cwd) : false);
        }
        return $this;
    }

    /**
     * Normalise les séparateurs de chemin
     * @param string $path Chemin
     * @return string Chemin normalisé
     */
    private function normalize_path($path) {
        return rtrim(str_replace("\\", "/", $path), "/");
    }

    /**
     * Vérifie qu'un chemin est situé dans la racine autorisée
     * @param string $realpath Chemin
     * @return bool
     */
    private function is_inside_root($realpath) {
        if ($this->_root === false or $realpath === false or $realpath === "") {
            return false;
        }
        $realpath = $this->normalize_path($realpath);
        return ($realpath === $this->_root or str_starts_with($realpath, $this->_root . "/"));
    }

    /**
     * Résout un chemin et le confine à la racine autorisée (le dossier parent est résolu pour les fichiers pas encore créés)
     * @param string $user_path Chemin fourni
     * @return string|false Chemin réel, ou false s'il est hors racine
     */
    private function resolve_in_root($user_path) {
        if ($this->_root === false or !is_string($user_path) or $user_path === "" or str_contains($user_path, "\0")) {
            return false;
        }
        $user_path = str_replace("\\", "/", $user_path);
        $absolute = (str_starts_with($user_path, "/") or preg_match("#^[A-Za-z]:/#", $user_path));
        if ($absolute) {
            $candidate = $user_path;
        } else {
            $user_path = preg_replace("#^\./+#", "", $user_path);
            $candidate = $this->_root . "/" . $user_path;
        }
        $real = realpath($candidate);
        if ($real !== false) {
            return ($this->is_inside_root($real) ? $this->normalize_path($real) : false);
        }
        $suffix = [];
        $current = $candidate;
        while (true) {
            $base = basename($current);
            $parent = dirname($current);
            if ($base === "" or $parent === $current) {
                return false;
            }
            array_unshift($suffix, $base);
            $parent_real = realpath($parent);
            if ($parent_real !== false) {
                $parts = [];
                foreach ($suffix as $part) {
                    if ($part === "" or $part === ".") {
                        continue;
                    }
                    if ($part === "..") {
                        if (empty($parts)) {
                            $parent_real = dirname($parent_real);
                        } else {
                            array_pop($parts);
                        }
                        continue;
                    }
                    $parts[] = $part;
                }
                $resolved = $this->normalize_path($parent_real) . (empty($parts) ? "" : "/" . implode("/", $parts));
                return ($this->is_inside_root($resolved) ? $resolved : false);
            }
            $current = $parent;
        }
    }

    /**
     * Ajoute un fichier au buffer
     * @param string $file Chemin du fichier qui sera écrit
     * @param string $content Contenu du fichier
     * @param boolean $rewrite Si le fichier est déja en buffer, faut-il le réecrire ? (true ou false, true par defaut)
     */
    public function add($file, $content, $rewrite = true) {
        if ($this->resolve_in_root($file) === false) {
            return;
        }
        if (!$this->exist($file) || $rewrite) {
            $this->_buffer[$file] = $content;
        }
    }

    /**
     * Vide le buffer ou supprime le fichier entré en paramètre
     * @param strig/boolean $file fichier à supprimer du buffer ou false (par defaut) pour vider entièrement le buffer
     */
    public function clear($file = false) {
        if ($file) {
            if ($this->exist($file)) {
                unset($this->_buffer[$file]);
            }
        } else {
            $this->_buffer = [];
        }
    }

    /**
     * Ecrit les fichiers mis en buffer et le vide
     */
    public function write() {
        foreach ($this->_buffer as $file => $content) {
            $cible = $this->resolve_in_root($file);
            if ($cible !== false) {
                file_put_contents($cible, $content, LOCK_EX);
            }
        }
        $this->clear();
    }

    /**
     * Ecrit les fichiers mis en buffer dans une achive et vide le buffer
     * @param string $zipname Nom de l'achive ("Archive.zip", par exemple)
     * @param booelan $memory_less Si true alors l'ecriture de l'archive prendra moins de mémoire mais sera plus lente
     */
    public function write_zip($zipname, $memory_less = false) {
        $cible = $this->resolve_in_root($zipname);
        if ($cible === false) {
            $this->clear();
            return;
        }
        if ($memory_less) {
            foreach ($this->_buffer as $file => $content) {
                ($zip = new ZipArchive())->open($cible, ZipArchive::CREATE);
                $zip->addFromString($file, $content);
                $zip->close();
            }
        } else {
            ($zip = new ZipArchive())->open($cible, ZipArchive::CREATE);
            foreach ($this->_buffer as $file => $content) {
                $zip->addFromString($file, $content);
            }
            $zip->close();
        }
        $this->clear();
    }

    /**
     * Retourne le nombre de fichiers dans le buffer
     * @return int Le nombre de fichiers dans le buffer
     */
    public function count() {
        return count($this->_buffer);
    }

    /**
     * Retourne si un fichier existe dans le buffer ou non
     * @param string $file Chemain du fichier
     * @return boolean True si le fichier existe, sinon false
     */
    public function exist($file) {
        return isset($this->_buffer[$file]);
    }

    /**
     * Retourne le contenu d'un fichier du buffer
     * @param string $file Chemain du fichier
     * @return string Contenu du fichier
     */
    public function content($file) {
        return ($this->exist($file) ? $this->_buffer[$file] : "");
    }

    /**
     * Ecrit les fichiers
     */
    public function __destruct() {
        $this->write();
    }
}
