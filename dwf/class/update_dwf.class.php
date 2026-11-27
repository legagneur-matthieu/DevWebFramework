<?php

/**
 * Cette classe permet de gérer les mises à jour de DWF
 * (a placer dans une inerface d'administration)
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class update_dwf {

    /**
     * Repo DWF
     * @var string Repo DWF
     */
    private $_dwf_repo = "https://github.com/legagneur-matthieu/devwebframework.git";

    /**
     * Cette classe permet de gérer les mises à jour de DWF
     * (a placer dans une inerface d'administration)
     * @param string $path Racine de DWF
     */
    public function __construct($path = "../../") {
        set_time_limit(0);
        $out = [];
        exec("git --version", $out);
        if (count($out) > 0) {
            if (!file_exists($path . '.git')) {
                $this->create_git($path);
            }
            $git_dir = realpath($path . ".git");
            if ($git_dir === false or !is_dir($git_dir)) {
                dwf_exception::warning_exception(632);
                return;
            }
            $dwf_path = dirname($git_dir);
            $git = "git -C " . escapeshellarg($dwf_path) . " ";
            $repo = escapeshellarg($this->_dwf_repo);
            if (isset($_POST["dwf_update"])) {
                exec($git . "pull " . $repo);
                js::alertify_alert("DWF a été mis à jour !");
            }
            $local_tags = [];
            $remote_tags = [];
            exec($git . "fetch " . $repo, $out);
            exec($git . "describe --tags", $local_tags);
            exec($git . "ls-remote --tags " . $repo, $remote_tags);
            $maj = $this->compare_version($local_tags, $remote_tags);
            echo html_structures::table(["Version GIT courante", "Version DWF courante", "Dernière version DWF disponible", "Status / Mise à jour"], [
                [$out[0], $maj["local"], $maj["remote"],
                    ( $maj["maj"] ? tags::tag("form", ["action" => "#", "method" => "post"], tags::tag(
                                            "div", ["class" => "form-group"], tags::tag(
                                                    "input", ["type" => "submit", "class" => "btn btn-block btn-primary", "value" => $maj["msg"], "name" => "dwf_update"]
                                            )
                                    )
                            ) :
                            $maj["msg"]
                    )
                ]
            ]);
        } else {
            dwf_exception::warning_exception(632);
        }
    }

    /**
     * Créé le dossier .git si il n'existe pas
     * @param string $path Racine de DWF
     */
    private function create_git($path) {
        $dwf_dir = realpath($path . "dwf");
        if ($dwf_dir === false) {
            dwf_exception::warning_exception(632);
            return;
        }
        $dwf_path = dirname($dwf_dir);
        $git = "git -C " . escapeshellarg($dwf_path) . " ";
        $repo = escapeshellarg($this->_dwf_repo);
        exec($git . "init");
        exec($git . "remote add origin " . $repo);
        exec($git . "fetch " . $repo);
        exec($git . "reset origin/master");
        js::alertify_alert($dwf_path . ".git introuvable ! <br />Création de .git depuis la dernière version de DWF ... <br />OK !");
    }

    /**
     * Compare les versions (tags) locale et distante 
     * @param array $local_tags Version (tag) locale
     * @param array $remote_tags Version (tag) distante
     * @return array Résultat de la comparaison
     */
    private function compare_version($local_tags, $remote_tags) {
        $remote_tags = explode("/", $remote_tags[count($remote_tags) - 1]);
        $remote_tags = $remote_tags[count($remote_tags) - 1];
        $local_tags = (count($local_tags) == 0 ? ["Unkown"] : explode("-", $local_tags[count($local_tags) - 1]));
        $from = [
            "." => ""
        ];
        $maj = (strtr($local_tags[0], $from) < strtr($remote_tags, $from));
        $local_tags = $local_tags[0] . (isset($local_tags[1]) ? "-" . $local_tags[1] : "");
        return [
            "maj" => $maj,
            "local" => $local_tags,
            "remote" => $remote_tags,
            "msg" => ($maj ? "Update from " . $local_tags . " to " . $remote_tags : "Already up-to-date." )
        ];
    }
}
