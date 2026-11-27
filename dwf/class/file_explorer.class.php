<?php

/**
 * Cette classe permet d'afficher et explorer une arborescence
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class file_explorer {

    /**
     * Racine autorisée pour l'exploration
     * @var string|false Racine autorisée pour l'exploration
     */
    private $_root = false;

    /**
     * Dossiers déjà visités (évite les boucles de liens symboliques)
     * @var array Dossiers déjà visités
     */
    private $_visited = [];

    /**
     * Cette classe permet d'afficher et explorer une arborescence
     * @param string $dir Dossier à explorer 
     * @param string|null $root Racine autorisée (le répertoire de travail courant par défaut)
     */
    public function __construct($dir, $root = null) {
        $candidate = (($root === null or $root === "") ? getcwd() : $root);
        $resolved = realpath($candidate);
        $this->_root = (($resolved !== false and is_dir($resolved)) ? $this->normalize_path($resolved) : false);
        $realdir = $this->resolve_in_root($dir);
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            $(document).ready(function () {
                $("div.file_explorer > ul.file_explorer").menu();
            });
        </script>
        <?php

        echo tags::tag("div", ["class" => "file_explorer"], ($realdir !== false ? $this->explore($realdir) : ""));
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
     * Vérifie qu'un chemin réel est situé dans la racine autorisée
     * @param string $realpath Chemin réel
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
     * Résout un chemin et le confine à la racine autorisée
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
        if ($real === false or !is_dir($real) or !$this->is_inside_root($real)) {
            return false;
        }
        return $this->normalize_path($real);
    }

    /**
     * Retourne un href relatif au projet, sans exposer un chemin système hors projet
     * @param string $realpath Chemin réel
     * @return string Chemin relatif
     */
    private function public_href($realpath) {
        $realpath = $this->normalize_path($realpath);
        $cwd = realpath(getcwd());
        if ($cwd !== false) {
            $cwd = $this->normalize_path($cwd);
            if ($realpath === $cwd or str_starts_with($realpath, $cwd . "/")) {
                return ltrim(substr($realpath, strlen($cwd)), "/");
            }
        }
        if ($this->_root !== false and ($realpath === $this->_root or str_starts_with($realpath, $this->_root . "/"))) {
            return ltrim(substr($realpath, strlen($this->_root)), "/");
        }
        return basename($realpath);
    }

    /**
     * Explore et affiche l'arborescence
     * @param string $dir Dossier à explorer 
     * @return string Liste HTML
     */
    private function explore($dir) {
        $li = "";
        $dir = $this->normalize_path($dir);
        if (in_array($dir, $this->_visited, true)) {
            return tags::tag("ul", ["class" => "file_explorer"], $li);
        }
        $this->_visited[] = $dir;
        foreach (glob($dir . "/*") as $dirorfile) {
            $real = realpath($dirorfile);
            if ($real === false or !$this->is_inside_root($real)) {
                continue;
            }
            $real = $this->normalize_path($real);
            $name = basename($real);
            if ($name === "" or str_starts_with($name, ".")) {
                continue;
            }
            $safe = htmlspecialchars($name, ENT_QUOTES, "UTF-8");
            if (is_dir($real)) {
                $id = "fe_" . substr(sha1($real), 0, 16);
                $a = tags::tag("a", ["href" => "#" . $id, "id" => $id], html_structures::glyphicon("folder-open", "Dossier") . " " . $safe) .
                        $this->explore($real);
            } else {
                $href = htmlspecialchars($this->public_href($real), ENT_QUOTES, "UTF-8");
                $a = tags::tag("a", ["href" => $href, "target" => "_blank", "rel" => "noopener noreferrer"], html_structures::glyphicon("file", "Fichier") . " " . $safe);
            }
            $li .= tags::tag("li", [], $a);
        }
        return tags::tag("ul", ["class" => "file_explorer"], $li);
    }

}
