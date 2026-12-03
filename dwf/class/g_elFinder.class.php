<?php

/**
 * Cette classe affiche le gestionnaire de fichiers elFinder
 * Il n'est pas recommandé de mettre deux instances de cette classe dans une même page
 * Pour autoriser un utilisateur à utiliser elFinder, vous devrez utiliser session::set_val("elFinder", true);
 * Cf le fichier connector.php (généré par cette classe s'il est absent) pour plus de détails et options.
 * Le connecteur généré n'impose pas de garde localhost : le navigateur distant doit pouvoir le joindre.
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class g_elFinder {

    /**
     * Cette classe affiche le gestionnaire de fichiers elFinder
     * Il n'est pas recommandé de mettre deux instances de cette classe dans une même page
     * Pour autoriser un utilisateur à utiliser elFinder, vous devrez utiliser session::set_val("elFinder", true);
     * Cf le fichier connector.php (généré par cette classe s'il est absent) pour plus de détails et options.
     *
     * @param string $conector_url URL du connecteur ( il est recommandé de laisser par defaut )
     */
    public function __construct($conector_url = "connector.php") {
        echo html_structures::link_in_body("../commun/src/js/elFinder/css/elfinder.min.css") .
        html_structures::script("../commun/src/js/elFinder/js/elfinder.min.js");
        export_dwf::add_files([realpath(__DIR__ . "/elFinder")]);
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            $(document).ready(function () {
                $('#elfinder').elfinder({
                    lang: 'fr',
                    url: <?= js::secure_var($conector_url); ?>
                }).elfinder('instance');
            })
        </script>
        <?php
        echo tags::tag("div", ["id" => "elfinder"], "");
        if (!file_exists($conector_url)) {
            $this->create_connector($conector_url);
        }
    }

    /**
     * Créé le connecteur (uniquement s'il n'existe pas encore) et le dossier files associé
     * @param string $connector_url URL du connecteur ( il est recommandé de laisser par defaut )
     */
    private function create_connector($connector_url) {
        $dir = dirname($connector_url);
        $files_dir = (($dir === "" or $dir === ".") ? "files" : $dir . "/files");
        if (!is_dir($files_dir)) {
            mkdir($files_dir, 0775, true);
        }
        $file = <<<'PHP'
<?php

/**
 * Connecteur elFinder généré par g_elFinder.
 * CF https://github.com/Studio-42/elFinder/wiki/Connector-configuration-options
 *
 * Pour autoriser l'accès : session::set_val("elFinder", true);
 * (à placer dans une interface d'administration). Pas de garde localhost :
 * le navigateur distant doit pouvoir joindre ce connecteur.
 */
class elFinder_connector {

    /**
     * Initialise le chargeur, vérifie la session et lance elFinder
     */
    public function __construct() {
        $this->classloader();
        session::start(false);
        if (session::get_val("elFinder")) {
            $root = realpath(__DIR__);
            $files = realpath(__DIR__ . "/files");
            if ($root === false or $files === false or !is_dir($files) or !$this->is_inside($root, $files)) {
                http_response_code(500);
                exit;
            }
            $script = (isset($_SERVER["SCRIPT_NAME"]) ? $_SERVER["SCRIPT_NAME"] : "");
            $url = rtrim(str_replace("\\", "/", dirname($script)), "/") . "/files/";
            $opts = [
                "roots" => [
                    [
                        "driver" => "LocalFileSystem",
                        "path" => $files,
                        "URL" => $url,
                        "tmbPath" => $files . "/.tmb",
                        "quarantine" => $files . "/.quarantine",
                        "uploadDeny" => ["all"],
                        "uploadAllow" => [
                            "image", "audio", "video",
                            "application/json", "application/pdf", "application/rtf", "application/x-7z-compressed", "application/x-latex", "application/xml", "application/zip",
                            "text/css", "text/csv", "text/plain",
                        ],
                        "uploadOrder" => ["deny", "allow"],
                        "accessControl" => "access",
                        "attributes" => [
                            [
                                "pattern" => "/^\/$/",
                                "locked" => true,
                            ],
                        ],
                    ]
                ]
            ];
            $connector = new elFinderConnector(new elFinder($opts));
            $connector->run();
        }
    }

    /**
     * Vérifie qu'un chemin réel est situé sous le dossier du connecteur
     * @param string $root Dossier du connecteur (realpath(__DIR__))
     * @param string $path Chemin réel à contrôler
     * @return bool
     */
    private function is_inside($root, $path) {
        $root = rtrim(str_replace("\\", "/", $root), "/");
        $path = rtrim(str_replace("\\", "/", $path), "/");
        return str_starts_with($path, $root . "/");
    }

    /**
     * Charge DWF et la configuration du projet en remontant depuis __DIR__
     */
    private function classloader() {
        $dir = __DIR__;
        $project_root = false;
        $dwf_class = false;
        while (true) {
            if (is_file($dir . "/class/config.class.php")) {
                $project_root = $dir;
            }
            if (is_dir($dir . "/dwf/class")) {
                $dwf_class = $dir . "/dwf/class";
            }
            $parent = dirname($dir);
            if ($parent === $dir) {
                break;
            }
            $dir = $parent;
        }
        if ($dwf_class !== false) {
            spl_autoload_register(function ($class) use ($dwf_class) {
                $filename = $dwf_class . "/" . $class . ".class.php";
                if (file_exists($filename)) {
                    include_once $filename;
                }
            });
            if (is_file($dwf_class . "/elFinder/autoload.php")) {
                include $dwf_class . "/elFinder/autoload.php";
            }
        }
        if ($project_root !== false and is_file($project_root . "/class/config.class.php")) {
            include $project_root . "/class/config.class.php";
        }
    }

}

/**
 * Masque les fichiers et dossiers cachés dont le nom commence par un point
 * (.htaccess, .git, .tmb, etc.)
 * @param string $attr Attribut demandé (read, write, locked, hidden)
 * @param string $path Chemin du fichier ou dossier
 * @param mixed $data Données du volume
 * @param object $volume Volume elFinder
 * @param bool $isDir S'agit-il d'un dossier
 * @param string $relpath Chemin relatif
 * @return bool|null
 */
function access($attr, $path, $data, $volume, $isDir, $relpath) {
    $basename = basename($path);
    if ($basename !== "" and isset($basename[0]) and $basename[0] === ".") {
        return !($attr == "read" or $attr == "write");
    }
    return null;
}

new elFinder_connector();
PHP;
        file_put_contents($connector_url, $file);
    }

}
