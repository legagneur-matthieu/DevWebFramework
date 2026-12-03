<?php

/**
 * Cette classe permet d'utiliser des template 
 * (en utilisant la librairie Smarty https://www.smarty.net/docsv2/fr/index.tpl)
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class template {

    /**
     * Permet de vérifier que la librairie Smarty a bien été appelée qu'une fois.
     * @var boolean Permet de vérifier que la librairie Smarty a bien été appelée qu'une fois.
     */
    private static $_called = false;

    /**
     * Dossier des templates
     * @var string  Dossier des templates
     */
    private $_dir = "./class/tpl";

    /**
     * Cette classe permet d'utiliser des template 
     * (en utilisant la librairie Smarty https://www.smarty.net/docsv2/fr/index.tpl)
     * 
     * @param string $tplname Nom du template ( nom du fichier sans l'extension .tpl !)
     * @param array $data Tableau associatif de données, les clés de la première dimension sont les variables du template
     */
    public function __construct($tplname, $data) {
        if (!self::$_called) {
            include_once __DIR__ . '/smarty/libs/Autoloader.php';
            export_dwf::add_files([realpath(__DIR__ . "/smarty")]);
            Smarty_Autoloader::register();
            if (!file_exists($this->_dir)) {
                mkdir($this->_dir);
            }
            self::$_called = true;
        }
        $tpl = $this->resolve_template($tplname);
        if ($tpl === false) {
            dwf_exception::warning_exception(0, ["msg" => "Nom de template invalide ou hors du dossier autorisé."]);
            return;
        }
        if (!file_exists($tpl)) {
            file_put_contents($tpl, "");
        }
        ($smarty = new Smarty());
        $smarty->setCompileDir($this->_dir . "/compile");
        foreach ($data as $key => $value) {
            $smarty->assign($key, $value);
        }
        $smarty->display($tpl);
    }

    /**
     * Résout le chemin d'un modèle en le confinant au dossier des templates.
     * Seul le nom de fichier (basename) est conservé ; les séparateurs et la remontée d'arborescence sont refusés.
     * 
     * @param string $tplname Nom du template (avec ou sans l'extension .tpl)
     * @return string|false Chemin du fichier .tpl, ou false si le nom est invalide
     */
    private function resolve_template($tplname) {
        if (!is_string($tplname) or $tplname === "" or str_contains($tplname, "\0")) {
            return false;
        }
        $base = basename(str_replace("\\", "/", $tplname));
        if (str_ends_with(strtolower($base), ".tpl")) {
            $base = substr($base, 0, -4);
        }
        if ($base === "" or $base === "." or $base === "..") {
            return false;
        }
        $dir = realpath($this->_dir);
        if ($dir === false or !is_dir($dir)) {
            return false;
        }
        $dir = rtrim(str_replace("\\", "/", $dir), "/");
        $tpl = $dir . "/" . $base . ".tpl";
        if (file_exists($tpl)) {
            $real = realpath($tpl);
            if ($real === false) {
                return false;
            }
            $real = str_replace("\\", "/", $real);
            if ($real !== $dir and !str_starts_with($real, $dir . "/")) {
                return false;
            }
            return $real;
        }
        return $tpl;
    }

    /**
     * Permet d'utiliser des templates 
     * (en utilisant la librairie Smarty https://www.smarty.net/docsv2/fr/index.tpl)
     * 
     * @param string $tplname Nom du template ( nom du fichier sans l'extension .tpl !)
     * @param array $data Tableau associatif de données, les clés de la première dimension sont les variables du template
     */
    public static function render($tplname, $data) {
        new template($tplname, $data);
    }

}
