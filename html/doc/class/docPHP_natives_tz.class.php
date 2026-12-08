<?php

class docPHP_natives_tz {

    public static function tags() {
        ?>
        <p>
            Cette classe permet de créer et manipuler des balises HTML avant de les afficher.
        </p>
        <p class="alert alert-info">
            Note 21.18.08 : dès sa création, cette classe est devenue centrale dans la génération de HTML dans les classes natives du framework. <br />
            Utiliser cette classe permet d'obtenir un code 100% PHP plus lisible et plus facile à maintenir qu'un code PHP "entrecoupé" de codes HTML. <br />
            Les impacts négatifs de cette classe sur l'utilisation de la mémoire et le temps d'exécution de PHP sont très faibles. <br />
            Bien entendu l'utilisation de cette classe dans vos projets et classes métiers reste facultative 
        </p>
        <p>Usage :</p>
        <?php
        js::monaco_highlighter('<?php\n' .
                '//Créé une balise p.maClasse et la retourne sous forme d\'une chaine de caractère\n' .
                'echo tags::tag("p", ["class"=>"maClasse"], "mon contenu");\n\n' .
                '//Créé une balise auto-fermée\n' .
                'echo tags::tag("input", ["name"=>"monInput"], false);\n\n' .
                '//Créé une balise ul.maListe sous forme d\'objet\n' .
                '$ul = tags::ul(["class"=>"maListe"], "");\n\n' .
                '//Ajout/modification d\'un attribut \n' .
                '$ul->set_attr("id", "maListe");\n\n' .
                '//Suppression d\'un attribut \n' .
                '$ul->del_attr("class");\n\n' .
                '//Retourne la valeur d\'un attribut\n' .
                '$ul->get_attr("class"); //retournera null si l\'attribut n\'existe pas\n\n' .
                '//Retourne le tag de la balise\n' .
                '$ul->get_tag(); //retourne "ul"\n\n' .
                '//Redéfinit le tag de la balise \n' .
                '$ul->set_tag("ol");\n\n' .
                '//Retourne le contenu de la balise\n' .
                '$ul->get_content();\n\n' .
                '//Redefinit le contenu de la balise, (ici une balise li)\n' .
                '$ul->set_content(tags::tag("li", [], "1e item"));\n\n' .
                '//Ajoute du contenu à la balise\n' .
                '$ul->append_content(tags::tag("li", [], "2e item"));\n\n' .
                '//Affiche la balise et son contenu\n' .
                'echo $ul;\n' .
                '?>'
        );
        ?>
        <p>
            tag() échappe les valeurs d'attributs, et retire les attributs on* ainsi que
            les URL javascript: et vbscript: (href, src, action, formaction, poster).
            Le contenu de tag() reste brut, ce qui permet d'imbriquer du HTML ou une balise script.
            Pour du texte non fiable, utiliser <strong>tags::safe()</strong>, qui échappe aussi le contenu.
        </p>
        <?php
        js::monaco_highlighter('<?php\n' .
                '//safe() échappe le contenu (contrairement à tag())\n' .
                'echo tags::safe("p", ["class"=>"alerte"], "<script>alert(1)</script>");\n' .
                '//affiche : <p class="alerte">&lt;script&gt;alert(1)&lt;/script&gt;</p>\n' .
                '?>'
        );
        ?>
        <p>Exemple :</p>
        <div class="row">
            <div class="col-sm-6">
                <p>Code :</p>
                <?php
                js::monaco_highlighter('<?php\n' .
                        '$ul = tags::ul();\n' .
                        'foreach (["Pomme", "Pêche", "Poire", "Abricot"] as $fruit) {\n' .
                        '    $ul->append_content(tags::tag("li", [], $fruit));\n' .
                        '}\n' .
                        'echo tags::tag("div", [], tags::tag(\n' .
                        '     "p", [], "Ma liste de " . tags::tag(\n' .
                        '         "strong", [], "fruit")\n' .
                        '     ) . $ul\n' .
                        ');\n\n' .
                        '// ou plus simplement avec html_structures\n' .
                        'echo tags::tag("div", [], tags::tag(\n' .
                        '     "p", [], "Ma liste de " . tags::tag(\n' .
                        '         "strong", [], "fruit")\n' .
                        '     ) . html_structures::ul(["Pomme", "Pêche", "Poire", "Abricot"])\n' .
                        ');\n' .
                        '?>'
                );
                ?>
            </div>
            <div class="col-sm-6">
                <p>Résultat :</p>
                <?php
                echo tags::tag('div', [], tags::tag(
                                'p', [], 'Ma liste de ' . tags::tag(
                                        'strong', [], 'fruit')
                        ) . html_structures::ul(['Pomme', 'Pêche', 'Poire', 'Abricot'])
                );
                ?>
            </div>
        </div>
        <?php
    }

    public static function task_manager() {
        ?>
        <p>
            Cette classe permet de gérer les tâches planifiées. <br />
            Contrairement à un pseudo cron qui dépend de l'activité des utilisateurs, <br />
            les tâches planifiées sont lancées à une heure précise, mais cela nécessite l'exécution permanente d'un script en CLI.
        </p>
        <h5>Initialisation</h5>
        <p>
            La méthode statique suivante doit être appelée dans votre projet,<br />
            cela initialisera une table et une entité "task" ainsi qu'un dossier "task_worker" dans votre projet.
        </p>
        <?php
        js::monaco_highlighter('<?php\n'
                . 'task_manager::init();\n'
                . '?>');
        ?>
        <h5>Workers</h5>
        <p>Un worker est une classe qui sera utilisée pour effectuer une tâche précise, <br />
            Exemple : <br />
        </p>
        <ul>
            <li>Envoyer des mails</li>
            <li>Nettoyer/sauvegarder la base de données</li>
            <li>Lancer des audits et créer des rapports</li>
        </ul>
        <p>Il doit être placé dans le dossier "task_worker" et se nommer "[nom_du_worker].worker.php"</p>
        <h6>Exemple de worker (affiche un hello world dans la console)</h6>
        <?php
        js::monaco_highlighter('<?php\n'
                . 'class hello {\n'
                . '    public static function run($param = []) {\n'
                . '        cli::write("Hello world !");\n'
                . '    }\n'
                . '}\n'
                . '?>');
        ?>
        <p>A noter que les classes du framework sont accessibles depuis les workers, un worker peut donc faire appel au task_manager pour programmer une nouvelle tâche (en cas d'erreur par exemple). <br />
            Exemple : votre worker doit envoyer un mail, l'envoi échoue car le SMTP est indisponible, vous pouvez capturer l'erreur pour programmer une nouvelle tentative d'envoi dans 1 heure.</p>
        <h5>Utilisation (dans le projet)</h5>
        <?php
        js::monaco_highlighter('<?php\n'
                . '//Programme une tâche utilisant le worker "send_mail" dans 30 secondes,\n'
                . '//on indique le mail dans le tableau de paramètres\n'
                . 'task_manager::add(time() + 30, "send_mail", ["mail" => "someone@host.com"]);\n\n'
                . '//Affiche les tâches en attente et terminées (à placer dans une administration\n'
                . 'task_manager::print_tasks();'
                . '?>'
        );
        ?>
        <h5>Execution</h5>
        <p>Pour lancer le script d'exécution des tâches, il faut ouvrir un terminal et exécuter la commande suivante :</p>
        <?php
        js::monaco_highlighter("php [votre-projet]/task_worker/run.php");
    }

    public static function template() {
        ?><p>Cette classe permet d'utiliser des templates en utilisant la librairie  
        <?= html_structures::a_link("https://www.smarty.net/docsv2/fr/index.tpl", "Smarty") ?></p>
        <p>Les templates doivent être créés dans le dossier <em>html/[votre-projet]/class/tpl</em> <br /> 
            ce dossier peut être créé par la classe template si vous ne le créez pas au préalable <br />
            le fichier de template doit être un fichier .tpl ( exemple <em>mon_template.tpl</em>) <br />
            les droits en écriture sur le dossier <em>html/[votre-projet]/class/tpl.compile</em> doivent être donnés au service web
        </p>
        <p>exemple, fichier <em>mon_template.tpl</em></p>
        <?php
        js::monaco_highlighter(''
                . '<p>Bienvenue { $name}</p>\n'
                . '<div class="row">\n'
                . '    <div class="col-sm-6">\n'
                . '        <ul>\n'
                . '            {foreach from=$list item=value}\n'
                . '                <li>{ $value}</li>\n'
                . '            {/foreach}\n'
                . '        </ul>\n'
                . '    </div>\n'
                . '    <div class="col-sm-6">\n'
                . '        <dl class="dl-horizontal">\n'
                . '            {foreach from=$list_asso key=key item=value}\n'
                . '                <dt>{ $key}</dt> <dd>{ $value}</dd>\n'
                . '            {/foreach}\n'
                . '        </dl>\n'
                . '    </div>\n'
                . '</div>'
                . '');
        ?>
        <p>Appel du template dans le code php (pages.class.php par exemple)</p>
        <?php
        js::monaco_highlighter('<?php\n'
                . 'new template("mon_template", [\n'
                . '    "name" => "Matthieu",\n'
                . '    "list" => ["une","simple","liste"],\n'
                . '    "list_asso" => [\n'
                . '        "une liste"=>"associatif",\n'
                . '        "tel"=>"0123456789",\n'
                . '        "mail"=>"mon.mail@monfai.fr"\n'
                . '        ]\n'
                . ']);\n'
                . '?>'
        );
    }

    public static function tenor() {
        ?>
        <p class="alert alert-warning">
            Obsolète : l'API Tenor a été fermée par Google le 30/06/2026, utilisez la classe klipy.
        </p>
        <p>
            Cette classe permet de retourner des Gifs de l'API TENOR
        </p>
        <p>
            Afin d'être utilisable, la clé api doit être renseignée dans <strong>config.class.php</strong> ainsi :
        </p>
        <?php
        js::monaco_highlighter('<?php\n'
                . 'public static static $_tenor_key= "VOTRE CLE API";\n'
                . '?>');
        echo'<p>Usage :</p>';
        js::monaco_highlighter('<?php\n'
                . 'new tenor();\n'
                . '?>');
    }

    public static function thread_manager() {
        ?>
        <p>Cette classe permet de multi-thread une fonction static avec un tableau de données</p>
        <?php
        js::monaco_highlighter('<?php\n'
                . 'maclass{\n'
                . '    public static function ma_fonction_static($param1,$param2){\n'
                . '        usleep(500000); //simule un temps d\'éxécution de 0.5s\n'
                . '        return "something";\n'
                . '    }\n'
                . '}\n\n'
                . '$data=[\n'
                . '    ["param1","param2",...],\n'
                . '    ["param1","param2",...],\n'
                . '    ["param1","param2",...],\n'
                . '    ["param1","param2",...],\n'
                . '    ["param1","param2",...],\n'
                . '    ["param1","param2",...],\n'
                . '    ...\n'
                . '];\n'
                . '$static_function="maclass::ma_fonction_static";\n'
                . '$maxthread=4;\n'
                . '$manager = new thread_manager($data, $static_function, $maxthead);\n'
                . '$results = $manager->get_results();\n'
                . '//temps d\'éxécution théorique (pour 20 lignes dans $data):\n'
                . '?>');
        ?>
        <p>Notes sur les temps théoriques et réels d'exécution :</p>
        <ul>
            <li>Temps théorique et réel monothread classique : 10s</li>
            <li>Temps théorique multi-thread (4) : 2.5s</li>
            <li>temps réel multi-thread (4) : 3.5s</li>
        </ul>
        <p>L'écart entre le temps réel et théorique est dû aux requêtes SQL et HTTP au service de threads mais reste avantageux face au monothread</p>
        <p>Si vous utilisez cette classe gardez en tête que PHP n'est pas conçu pour le multi-threading et que cette classe est juste un outil pour paralléliser des traitements de données</p>
        <?php
    }

    public static function time() {
        ?>
        <p>La classe "time" permet d'effectuer des calculs sur les dates et des conversions de format de dates US <=> FR</p>
        <?php
        js::monaco_highlighter('<?php\n'
                . '//Démarre un chronomètre pour chronometrer la durée d\'éxécution d\'un bout de code,\n'
                . '//il est possible d\'utiliser plusieurs chronomètres en leurs spécifiant un identifiant \n'
                . '//l\'identifiant peut être un nombre ou une chaine de caractères\n'
                . 'time::chronometer_start($id = 0);\n\n'
                . '//Retourne le temps mesuré par un chronomètre depuis son lancement\n'
                . 'time::chronometer_get($id = 0);\n\n'
                . '//retourne si une année est bissextile ou non.\n'
                . 'time::anne_bisextile($an);\n\n'
                . '//Retourne le mois "en lettres" du numéro de mois passé en paramètre\n'
                . 'time::convert_mois($num_mois);\n\n'
                . '//Convertit une date au format FR (dd/mm/yyyy) au format US (yyyy-mm-dd) \n'
                . 'time::date_fr_to_us($dateFR);\n\n'
                . '//Convertit une date au format US (yyyy-mm-dd) au format FR (dd/mm/yyyy)\n'
                . 'time::date_us_to_fr($dateUS);\n\n'
                . '//Cette fonction permet d\'additioner ou de soustraire un nombre de mois à une date initiale\n'
                . 'time::date_plus_ou_moins_mois($date, $mois);\n\n'
                . '//Affiche un élément de formulaire pour renseigner une date (jour/mois/année)\n'
                . '//(il est plus commun d\'utiliser un datepicker (cf form)\n'
                . 'time::form_date($label, $post, $value = null);\n\n'
                . '//Retourne la date saisie dans l\'élément de formulaire time::form_date()\n'
                . 'time::get_form_date($post);\n\n'
                . '//Retourne un tableau d\'informations sur la date passée en paramètre\n'
                . 'time::get_info_from_date($date_us);\n\n'
                . '//Retourne le nombre de jours dans un mois \n'
                . '//(l\'année doit être renseignée pour gérer les années bissextiles)\n'
                . 'time::get_nb_jour($num_mois, $an);\n\n'
                . '//Retourne l\'âge actuel en fonction d\'une date de naissance\n'
                . 'time::get_yers_old($d, $m, $y);\n\n'
                . '//Parse un temps en secondes en jours/heures/minutes/secondes \n'
                . '//pour les temps inférieurs à 1 seconde, le parse peut se faire en millisecondes ou microsecondes\n'
                . 'time::parse_time($secondes);\n\n'
                . '//astuce pour afficher un chronomètre bien présenté\n'
                . 'echo time::parse_time(time::chronometer_get($id));\n'
                . '?>');
    }

    public static function tinymce() {
        ?>
        <p class="alert alert-warning">
            <span>Déprécié depuis la version 21.25.02, utilisez plutôt Summernote</span>
        </p>
        <hr>
        <h3 class="text-center">js::summernote</h3>
        <hr>
        <?php
        docPHP_natives_js::summernote();
    }

    public static function tor() {
        ?>
        <p>Cette classe permet de récupérer une ressource (http ou https) en passant par tor (proxy SOCKS5)</p>
        <?php
        js::monaco_highlighter('<?php\n'
                . '$tor = new tor("127.0.0.1", 9050);\n'
                . '$data = $tor->wget($url);\n'
                . 'if ($data === false) {\n'
                . '    echo $tor->get_error();\n'
                . '}\n'
                . '?>');
    }

    public static function trad() {
        ?>
        <p>Cette classe permet de créer des traductions à partir de clés, <br />
            l'administration de clés=>traductions se fait par une interface à placer dans la partie administration de l'application. <br />
            le langage de l'utilisateur est défini dans session::get_lang() (peut être modifié par session::set_lang()) <br />
            Les traductions peuvent être gérées en base de données (par défaut) ou par des fichiers JSON (CF : paramètres du constructeur)
        </p>
        <?php
        js::monaco_highlighter('<?php\n'
                . '//affiche l\'interface d\'administration\n'
                . '(new trad())->admin();\n\n'
                . '//affiche les traductions liées au clés \'CLE_1\' et \'CLE_2\'\n'
                . '$trad=new trad();\n'
                . 'echo $trad->t("CLE_1");\n'
                . 'echo $trad->t("CLE_2");\n'
                . '?>'
        );
    }

    public static function update_dwf() {
        ?>
        <p>Cette classe permet de gérer les mises à jour de DWF (à placer dans une interface d'administration) <br />
            ATTENTION ! GIT doit être installé sur la machine hôte !
        </p>
        <?php
        js::monaco_highlighter('<?php new update_dwf(); ?>');
        $vers = "21.25.02";
        $versm1 = "21.24.10";
        $vgit = "2.34.1";
        echo html_structures::table(["Version GIT courante", "Version DWF courante", "Dernière version DWF disponible", "Statut / Mise à jour"], [
            ["git version " . $vgit, $vers, $vers, "Already up-to-date."],
            ["OU", "", "", ""],
            ["git version " . $vgit, $versm1, $vers, '<input type="submit" class="btn btn-block btn-primary" value="Update from ' . $versm1 . ' to ' . $vers . '" />']
        ]);
    }

    public static function video() {
        ?>
        <p>Cette classe permet d'afficher une vidéo avec un player accessible</p>
        <?php
        js::monaco_highlighter('<?php new video("./files/videos/nuagesMusicman921.webm",$id="video-js"); ?>');
        ?>
        <div style='width:600px' class="mx-auto">
            <?php
            new video('./files/videos/nuagesMusicman921.webm');
            ?>
        </div>
        <p>Crédit : <br />
            Vidéo : Nuages - Libre de Droits <a href="https://www.youtube.com/watch?v=NqIw5wHvGYQ">https://www.youtube.com/watch?v=NqIw5wHvGYQ</a> <br />
            Musique  : Dread (v2) - musicman921 <a href="https://musicman921.newgrounds.com/">https://musicman921.newgrounds.com/</a>
        </p><?php
    }

    public static function vpage() {
        ?>
        <p>Affiche une page virtuelle (iframe) à partir du contenu fourni</p>
        <?php
        js::monaco_highlighter('<?php\n'
                . 'ob_start();\n'
                . '//contenu\n'
                . 'new vpage(ob_get_clean(),$title="vpage",$ttl = 86400);\n'
                . '?>');
        new vpage("<p>test</p>", $title = "vpage", $ttl = 86400);
    }

    public static function vticker() {
        ?>
        <h3 class="text-center">js::vTicker</h3>
        <hr>
        <?php
        docPHP_natives_js::vTicker();
    }

    public static function w3c_validate() {
        ?>
        <p>
            Vérifie qu'un HTML ou une URL publique respecte les normes W3C, via l'API Nu (sans clé). <br />
            html() envoie le document en POST. url() demande au validateur d'aller chercher une page en ligne.
        </p>
        <?php
        js::monaco_highlighter('<?php\n'
                . '$ok = w3c_validate::html($html);\n'
                . '$ok = w3c_validate::url($url);\n'
                . '?>');
    }

    public static function web_push() {
        ?>
        <p>
            Cette classe permet d'envoyer des notifications Web Push (API Push des navigateurs) : <br />
            l'utilisateur reçoit la notification même si le site est fermé, tant que son navigateur est ouvert ou actif en arrière-plan. <br />
            Elle est écrite en PHP pur, sans librairie externe : authentification VAPID (RFC 8292) et chiffrement aes128gcm (RFC 8291), <br />
            elle requiert les extensions PHP <em>openssl</em> et <em>curl</em>.
        </p>
        <p class="alert alert-warning">
            L'API Push n'est disponible que dans un contexte sécurisé : un site en HTTPS ou en <em>http://localhost</em>. <br />
            Elle ne fonctionne pas en HTTP via une adresse IP du réseau local (exemple : <em>http://192.168.1.10/</em>), le bouton d'activation est alors désactivé.
        </p>
        <p>Au premier <em>new web_push()</em>, la classe génère elle-même tout ce dont elle a besoin, aucune commande n'est à lancer :</p>
        <ul>
            <li>l'entité <em>web_push_subscription</em> (abonnements des navigateurs) via <em>entity_generator</em></li>
            <li>le service worker <em>src/web_push_sw.js</em></li>
            <li>le service d'abonnement <em>services/s_web_push.service.php</em> (les services doivent être actifs dans le projet)</li>
            <li>
                la paire de clés VAPID, une par projet (<em>web_push_[empreinte du projet].pem</em>), 
                hors du dossier web, dans le dossier de configuration de l'utilisateur qui exécute le serveur web :
                <ul>
                    <li>Linux : <em>~/.config/dwf</em> (ou <em>$XDG_CONFIG_HOME/dwf</em>)</li>
                    <li>Windows : <em>%APPDATA%\dwf</em></li>
                    <li>macOS : <em>~/Library/Application Support/dwf</em></li>
                </ul>
            </li>
        </ul>
        <p>Il est possible d'imposer un autre dossier pour les clés VAPID dans la config du projet :</p>
        <?php
        js::monaco_highlighter('<?php\n'
                . 'class config {\n'
                . '    //...\n'
                . '    //dossier des clés VAPID de web_push (doit être accessible en écriture par le serveur web)\n'
                . '    public static $_web_push_dir = "/var/lib/dwf";\n'
                . '}\n'
                . '?>');
        ?>
        <p class="alert alert-info">
            Ne perdez pas et ne partagez pas la clé VAPID : si elle est régénérée, tous les abonnements existants deviennent invalides. <br />
            Si le dossier personnel de l'utilisateur du serveur web est aussi la racine de votre dépôt git 
            (c'est le cas de <em>www-data</em> sous Debian / Ubuntu, dont le dossier personnel est <em>/var/www</em>), 
            pensez à ajouter <em>/.config/</em> au <em>.gitignore</em>. <br />
            Si le dossier ne peut pas être créé ou si la clé ne peut pas être générée, la classe affiche un warning (631 ou 641) sans interrompre le script.
        </p>
        <p>Usage :</p>
        <?php
        js::monaco_highlighter('<?php\n'
                . '//contact VAPID transmis aux services push ("mailto:" ou URL https, "mailto:webmaster@[nom du serveur]" par défaut)\n'
                . '$push = new web_push("mailto:contact@mon-site.fr");\n\n'
                . '//affiche le bouton d\'activation des notifications et son script\n'
                . '//(demande de permission, enregistrement du service worker et de l\'abonnement)\n'
                . 'echo $push->button("Activer les notifications", "btn btn-primary");\n\n'
                . '//envoie une notification à tous les abonnés\n'
                . '//l\'URL ouverte au clic est relative à la racine du projet\n'
                . '$result = $push->send("Titre", "Message", "index.php?page=messages");\n\n'
                . '//envoie une notification aux navigateurs d\'un utilisateur, conservée 1 heure par le service push si l\'appareil est hors ligne\n'
                . '$result = $push->send("Titre", "Message", "index.php", session::get_user_id(), 3600);\n\n'
                . '//bilan de l\'envoi\n'
                . '//["sent" => envoyées, "expired" => abonnements expirés supprimés, "failed" => échecs]\n'
                . 'echo $result["sent"];\n\n'
                . '//autorise un autre service push (suffixe d\'hôte)\n'
                . 'web_push::$_push_hosts[] = "push.mon-service.fr";\n'
                . '?>');
        ?>
        <p>
            L'abonnement est rattaché à l'utilisateur connecté au moment où il clique sur le bouton (0 s'il n'est pas connecté), <br />
            la signature de <em>send()</em> est : <em>send($title, $body, $url = "index.php", $user = null, $ttl = 86400)</em>, <br />
            <em>$user = null</em> envoie la notification à tous les abonnements. <br />
            Les abonnements expirés (réponse 404 ou 410 du service push) sont supprimés automatiquement. <br />
            La directive CSP <em>worker-src 'self'</em> est ajoutée automatiquement par <em>button()</em>.
        </p>
        <p>Sécurité :</p>
        <ul>
            <li>
                le serveur ne contacte que des endpoints en HTTPS (port 443) dont l'hôte appartient à <em>web_push::$_push_hosts</em> 
                (FCM / Chrome, Mozilla, Windows, Apple), un abonnement vers un autre hôte est refusé : 
                cela empêche d'utiliser votre serveur pour appeler votre réseau interne (SSRF)
            </li>
            <li>le service <em>s_web_push</em> exige un jeton de session généré par <em>button()</em> (protection CSRF)</li>
            <li>les clés de l'abonnement sont vérifiées avant l'enregistrement et chaque notification est chiffrée pour le seul navigateur destinataire</li>
        </ul>
        <p>Limites :</p>
        <ul>
            <li>les notifications sont envoyées une par une, l'envoi peut être long avec beaucoup d'abonnés (pensez à <em>task_manager</em> ou <em>thread_manager</em>)</li>
            <li>le contenu d'une notification (titre, texte, URL et icône) est limité à 3993 octets</li>
            <li>sur iPhone et iPad (iOS 16.4 et supérieur), les notifications ne sont disponibles qu'une fois le site ajouté à l'écran d'accueil</li>
            <li>il n'y a pas encore de désabonnement manuel, l'utilisateur peut révoquer la permission depuis son navigateur</li>
            <li>en production, réservez l'envoi de notifications aux utilisateurs authentifiés (administration, événements métiers ...)</li>
        </ul>
        <p>Codes d'erreurs (warnings, n'interrompent pas le script) :</p>
        <ul>
            <li>631 : le dossier des clés, le service worker ou le service n'a pu être créé (droits d'écriture)</li>
            <li>641 : la clé VAPID n'a pu être générée, enregistrée ou lue</li>
            <li>642 : la notification n'a pu être signée ou chiffrée, ou elle est trop volumineuse</li>
            <li>643 : le service push a refusé la notification (code HTTP autre que 2XX, 404 ou 410) ou n'a pas pu être contacté</li>
        </ul>
        <?php
    }

    public static function websocket() {
        ?>
        <p> 
            Les WebSocket permettent de faire de la communication en temps réel (Real Time Connexion, RTC). <br />
            L'utilisation première des WebSocket est pour les tchats entre utilisateurs 
            mais ils peuvent aussi être utilisé pour notifier un utilisateur <br />
            ou afficher une donnée très variable dans le temps en temps réel (exemple : un stock dans une application de gestion)
        </p>
        <p>
            Un serveur de WebSocket tourne indépendamment du serveur web et écoute son propre port (9000 par défaut dans DWF, paramétrable dans la config du projet). <br />
            il est possible de lancer le serveur en mode console (CLI), notamment pour débugger :
        </p>
        <?php
        js::monaco_highlighter('php [chemin]/html/[votre-projet]/websocket/index.php');
        ?>
        <p>En production, il est possible de laisser l'application lancer elle-même le serveur de websocket en utilisant la classe services pour lancer une requête qui lancera le serveur :</p>
        <?php
        js::monaco_highlighter('<?php\n'
                . 'service::HTTP_POST("http://localhost/[votre-projet]/websocket/index.php");\n'
                . '?>');
        ?>
        <p>L'application ne lancera le serveur qu'une seule fois.</p>
        <p>Côté client, la connexion peut être géré avec l'objet <?= html_structures::a_link("https://javascript.info/websocket", "JS natif WebSocket", "", "", true) ?> </p>
        <?php
        js::monaco_highlighter(''
                . '    var socket = null;\n'
                . '    (function start_websocket() {\n'
                . '        //websocket_server::url() donne ws:// ou wss:// selon config::$_WS_ssl\n'
                . '        socket = new WebSocket("<?= websocket_server::url() ?>");\n'
                . '        socket.addEventListener("open", function (e) {\n'
                . '            //cette ligne permet d\'authentifier un utilisateur qui serait authentifié sur l\'aplication\n'
                . '            socket.send(\'{"action": "auth", "token": "<?= websocket_server::auth() ?>"}\');\n'
                . '        });\n'
                . '        socket.addEventListener("close", function (e) {\n'
                . '            //retente une connexion toutes les 10 secondes en cas de coupure\n'
                . '            socket = null;\n'
                . '            let si_ws_reco = setInterval(function () {\n'
                . '                if (socket) {\n'
                . '                    start_websocket();\n'
                . '                    clearInterval(si_ws_reco);\n'
                . '                }\n'
                . '            }, 10000);\n'
                . '        });\n'
                . '        socket.addEventListener("message", function (e) {\n'
                . '            data = JSON.parse(e.data);\n'
                . '            //verifie si l\'utilisateur est authentifié\n'
                . '            if (undefined != data.auth) {\n'
                . '                if (data.auth) {\n'
                . '                    //l\'utilisateur est authentifié\n'
                . '                } else {\n'
                . '                    //l\'utilisateur n\'est pas authentifié, affiche l\'erreur\n'
                . '                    alert(data.message);\n'
                . '                }\n'
                . '            }\n'
                . '        });\n'
                . '    })();\n');
        ?>
        <p>
            <strong>SSL/TLS (wss://)</strong> <br />
            Pour chiffrer les échanges, il suffit de mettre <strong>config::$_WS_ssl = true;</strong> dans la configuration. <br />
            Le serveur websocket et websocket_request passent alors automatiquement en TLS, sans autre modification du code. <br />
            Côté JavaScript, utilisez websocket_server::url() qui renvoie ws:// ou wss:// selon la configuration. <br />
            Le certificat utilisé est recherché dans cet ordre :
        </p>
        <ol>
            <li>le certificat et la clé indiqués dans config::$_WS_ssl_cert et config::$_WS_ssl_key (facultatifs, null par défaut) ;</li>
            <li>sinon, le certificat Let's Encrypt du serveur, s'il est lisible ;</li>
            <li>sinon, un certificat auto-signé généré automatiquement au premier lancement dans dwf/ssl.</li>
        </ol>
        <p>
            Attention : les navigateurs refusent les certificats auto-signés. <br />
            Le certificat auto-signé ne sert donc qu'aux clients CLI et aux tests en local, en production il faut un vrai certificat (par exemple celui de Let's Encrypt). <br />
            Le dossier dwf/ssl contient une clé privée : il ne doit jamais être commité ni partagé.
        </p>
        <p>
            Les websockets de DWF fonctionnent avec l'envoi et la réception de chaînes JSON. <br />
            dans les chaînes d'envoi vers le serveur une clé "action" est obligatoire afin d'indiquer au websocket quel traitement appliquer. <br />
            le reste des clés sont libres. <br />
            la seule action définie par défaut est l'action d'authentification qui prend en seconde clé un token d'authentification (qui peut être vide) :
        </p>
        <?php
        js::monaco_highlighter('{"action":"auth","token":""}');
        ?>
        <p>Le retour est une de ces possibilités :</p>
        <?php
        js::monaco_highlighter('{"auth":false,"message":"Empty token"}\n' .
                '{"auth":false,"message":"Invalid token"}\n' .
                '{"auth":false,"message":"Token conflict"}\n' .
                '{"auth":true,"message":"OK"}');
        ?>
        <p>Pour rajouter une action, il suffit de rajouter une classe dans le dossier "websocket" du projet qui sera nommé : <br />
            <strong>[nomDeLAction].ws.php</strong> <br />
            et qui doit avoir la forme suivante :
        </p>
        <?php
        js::monaco_highlighter('<?php\n'
                . 'class nomDeLAction {\n'
                . '\n'
                . '    /**\n'
                . '     * \n'
                . '     * @param websocket_client $client le client qui a emit la requête\n'
                . '     * @param array $message La chaine JSON déjà convertie en tableau\n'
                . '     */\n'
                . '    public function __construct(&$client, &$message) {\n'
                . '        //traitement à faire\n'
                . '        //Les classes de DWF et les Entity du projet sont utilisables\n'
                . '\n'
                . '        //envoi une réponse à l\'émetteur\n'
                . '        $client->write("réponse");\n'
                . '    }\n'
                . '}\n'
                . '?>\n');
        ?>
        <p>La classe <strong>websocket_client</strong> permet de gérer les utilisateurs connectés, <br />
            elle possède aussi des méthodes statiques qui permettent de sélectionner d'autres utilisateurs connectés. <br />
            Gardez en tête qu'un utilisateur peut avoir des connexions multiples (s'il ouvre plusieurs onglets par exemple).
        </p>
        <p>
            À la poignée de main, le serveur renseigne <strong>get_isBrowser()</strong> pour indiquer si le client semble être un navigateur. <br />
            Un client <strong>websocket_request</strong> s'identifie avec l'en-tête <code>X-DWF-Client: cli</code> et n'est pas vu comme un navigateur. <br />
            Sinon, la présence d'un en-tête Origin, ou un User-Agent typique de navigateur, sont des indices. <br />
            Ce n'est qu'une indication, pas une mesure de sécurité : un client CLI peut imiter un navigateur. <br />
            Le contrôle d'accès réel (par exemple n'autoriser que les utilisateurs authentifiés d'un navigateur) doit vérifier la session ou un jeton, par exemple avec l'action <code>auth</code>.
        </p>
        <p>
            Le serveur parle le protocole WebSocket standard (RFC 6455) : poignée de main HTTP Upgrade, trames texte (messages jusqu'à 16 Mo, fragmentation gérée), ping/pong et fermeture. <br />
            Un client qui ne fait pas la poignée de main (simple socket TCP) est refusé. Les messages binaires et les trames non masquées envoyées par un client sont refusés.
        </p>
        <p>
            La classe <strong>websocket_request</strong> est un client WebSocket PHP (RFC 6455) qui permet de lancer des requêtes au serveur depuis PHP
        </p>
        <?php
        js::monaco_highlighter('<?php\n'
                . '$wr = new websocket_request($host = "127.0.0.1", $port = 9000);\n'
                . '//vérifie que la connexion et la poignée de main ont réussi\n'
                . '$wr->is_connected();\n'
                . '//envoie un message sans attendre de réponse\n'
                . '$wr->send("message");\n'
                . '//attend le prochain message du serveur (10 secondes par défaut, false si le délai est dépassé ou si la connexion est fermée)\n'
                . '$reponse = $wr->receive($timeout = 10);\n'
                . '//envoie un message en attendant une réponse (taille maximale de la réponse en Mo, puis délai en secondes)\n'
                . '$reponse = $wr->request("message", $max_mo = 16, $timeout = 10);\n'
                . '//Ferme la connexion\n'
                . '$wr->close();\n'
                . '?>\n');
    }

    public static function wled() {
        ?>
        <p>Cette classe permet d'exploiter l'API HTTP de <a href="https://github.com/Aircoookie/WLED" target="_blank">WLED</a></p>
        <?php
        js::monaco_highlighter('<?php\n'
                . '//créé un objet WLED\n'
                . '$wled = new wled("192.168.1.10");\n'
                . '//change les couleur rouge, vert et bleu et envoie la requête a WLED\n'
                . '$wled->set_red(255)->set_green(255)->set_blue(255)->exec();\n'
                . '//redémarre WLED\n'
                . '$wled->sreboot()->exec();\n'
                . '?>');
    }

    public static function writer() {
        ?>
        <p>Cette classe permet de gérer un buffer à l'écriture de fichiers </p>
        <?php
        js::monaco_highlighter('<?php\n'
                . '//Ajoute un fichier au buffer\n'
                . 'writer::get_instance()->add($file, $content);' . '\n\n'
                . '//Vérifie si un fichier est dans le buffer\n'
                . 'writer::get_instance()->exist($file);' . '\n\n'
                . '//Retourne le contenu d\'un fichier du buffer (chaine vide si non)\n'
                . 'writer::get_instance()->content($file);' . '\n\n'
                . '//Retourne le nombre de fichiers dans le buffer\n'
                . 'writer::get_instance()->count();' . '\n\n'
                . '//Supprime un fichier du buffer\n'
                . 'writer::get_instance()->clear($file);' . '\n\n'
                . '//Supprime tout les fichiers du buffer\n'
                . 'writer::get_instance()->clear();' . '\n\n'
                . '//Ecrit les fichiers du buffer sur le disque dur (et vide le buffer)\n'
                . 'writer::get_instance()->write();' . '\n\n'
                . '//Ecrit les fichiers du buffer dans une archive (et vide le buffer)\n'
                . 'writer::get_instance()->write_zip($zipname);\n'
                . '?>'
        );
    }
}
