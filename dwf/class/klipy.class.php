<?php

/**
 * Cette classe permet de retourner des Gifs de l'API KLIPY (remplace tenor, API compatible Tenor v2)
 * Nécessite config::$_klipy_key
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class klipy {

    /**
     * Cette classe permet de retourner des Gifs de l'API KLIPY
     */
    public function __construct() {
        export_dwf::add_files([realpath(__DIR__ . "/klipy_tpl")]);
        if (file_exists('./services/index.php')) {
            if (!empty(config::$_klipy_key)) {
                if (!file_exists('./services/s_klipy.service.php')) {
                    $this->mk_service();
                }
                $this->search();
            } else {
                dwf_exception::warning_exception(700, [
                    'msg' => 'Absence de la clé API',
                ]);
            }
        } else {
            dwf_exception::warning_exception(622, ['_s_' => 's_klipy']);
        }
    }

    /**
     * Recherche des Gifs de l'API KLIPY
     */
    private function search() {
        $form = new form('form_klipy');
        $form->input('KLIPY Search', 'klipysearch');
        $form->submit('btn btn-outline-primary', 'Rechercher');
        echo $form->render();
        ?>
        <div class="card">
            <div class="card-body klipys"></div>
            <div class="card-footer text-end small">Powered by KLIPY</div>
        </div>
        <script nonce="<?= csp::get_nonce() ?>">
            $(document).ready(function () {
                $("#klipysearch").attr("placeholder", <?= js::secure_var("Search KLIPY") ?>);
                $(".klipys").parent(".card").hide();
                $(".form_klipy").submit(function (e) {
                    e.preventDefault();
                    $(".klipys").parent(".card").show();
                    $.get("./services/index.php", {service: "s_klipy", action: "search_html", q: $("#klipysearch").val()}, function (data) {
                        $(".klipys").html(data);
                    }, "html");
                });
            });
        </script>
        <?php
    }

    /**
     * Copie le service s_klipy dans le dossier services du projet
     */
    private function mk_service() {
        file_put_contents('./services/s_klipy.service.php', file_get_contents(__DIR__ . '/klipy_tpl/s_klipy'));
    }

}
