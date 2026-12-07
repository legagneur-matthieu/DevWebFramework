<?php

/**
 * Cette classe corrige un texte via l'API publique LanguageTool
 * (https://api.languagetool.org/v2/check, sans clé, environ 20 requêtes/min et 20 Ko par requête)
 * et affiche les corrections grâce à la librairie finediff. <br />
 * Auteur original : Dyrk (API Reverso, désormais inaccessible)<br />
 * Modifié par LEGAGNEUR Matthieu
 * @url https://languagetool.org/http-api/
 * @author Dyrk <https://dyrk.org>
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class reversoLib {

    /**
     * Délai maximal de connexion à l'API, en secondes
     * @var int Délai en secondes
     */
    const CONNECT_TIMEOUT = 5;

    /**
     * Délai maximal d'une requête à l'API, en secondes
     * @var int Délai en secondes
     */
    const TIMEOUT = 15;

    /**
     * Taille maximale d'un texte envoyé à l'API, en octets (limite de l'offre gratuite)
     * @var int Taille maximale en octets
     */
    const MAX_BYTES = 20 * 1024;

    /**
     * URL de l'API LanguageTool
     * @var string URL
     */
    const API = "https://api.languagetool.org/v2/check";

    /**
     * User-Agent identifiant l'outil
     * @var string User-Agent
     */
    const USER_AGENT = "DWF-reversoLib/1.0 (DevWebFramework; https://languagetool.org/http-api/; contact: legagneur.matthieu@gmail.com)";

    /**
     * Correspondance des codes langue habituels (Reverso ou ISO) vers les codes LanguageTool
     * @var array Correspondance
     */
    private static $_langues = [
        "fra" => "fr",
        "fr" => "fr",
        "fre" => "fr",
        "french" => "fr",
        "francais" => "fr",
        "français" => "fr",
        "eng" => "en-US",
        "en" => "en-US",
        "english" => "en-US",
        "anglais" => "en-US",
        "spa" => "es",
        "es" => "es",
        "spanish" => "es",
        "espagnol" => "es",
        "deu" => "de-DE",
        "ger" => "de-DE",
        "de" => "de-DE",
        "german" => "de-DE",
        "allemand" => "de-DE",
        "ita" => "it",
        "it" => "it",
        "italian" => "it",
        "italien" => "it",
        "por" => "pt-PT",
        "pt" => "pt-PT",
        "portuguese" => "pt-PT",
        "portugais" => "pt-PT",
        "nld" => "nl",
        "dut" => "nl",
        "nl" => "nl",
        "dutch" => "nl",
        "neerlandais" => "nl",
        "néerlandais" => "nl",
        "auto" => "auto",
    ];

    /**
     * Langue de la correction
     * @var string Langue de la correction
     */
    private $_langue = "fra";

    /**
     * Langue de la correction ("fra" par defaut, mappée vers fr pour LanguageTool)
     * @param string $lg Langue de la correction (fra, eng, ou un code LanguageTool : fr, en-US, auto, ...)
     */
    public function set_langue($lg) {
        $this->_langue = $lg;
    }

    /**
     * Retourne la langue de la correction telle qu'elle a été définie
     * @return string Code langue (fra par défaut)
     */
    public function get_langue() {
        return $this->_langue;
    }

    /**
     * Corrige un texte via LanguageTool et affiche les corrections grâce à la librairie finediff
     * @param string $txt Texte à corriger (20 Ko maximum)
     * @return string|false Texte avec les corrections à appliquer (HTML), false si le texte est trop long, si l'API est indisponible ou si la réponse est invalide
     */
    public function correctionText($txt) {
        $txt = (string) $txt;
        if (strlen($txt) > self::MAX_BYTES) {
            return false;
        }
        $ch = curl_init(self::API);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => http_build_query([
                "text" => $txt,
                "language" => $this->lt_language(),
            ], "", "&"),
            CURLOPT_HTTPHEADER => [
                "Content-Type: application/x-www-form-urlencoded",
                "Accept: application/json",
            ],
            CURLOPT_USERAGENT => self::USER_AGENT,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_ENCODING => "",
            CURLOPT_CONNECTTIMEOUT => self::CONNECT_TIMEOUT,
            CURLOPT_TIMEOUT => self::TIMEOUT,
            CURLOPT_SSL_VERIFYPEER => true,
        ]);
        $raw = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        if (\PHP_VERSION_ID < 80500) {
            curl_close($ch);
        }
        unset($ch);
        if ($raw === false or $code < 200 or $code >= 300) {
            return false;
        }
        $result = json_decode($raw, true);
        if (!is_array($result) or !isset($result["matches"]) or !is_array($result["matches"])) {
            return false;
        }
        return php_finediff::DiffToHTML($txt, self::appliquer($txt, $result["matches"]));
    }

    /**
     * Code langue LanguageTool correspondant à la langue définie
     * @return string Code LanguageTool (fr, en-US, auto, ...)
     */
    private function lt_language() {
        $lg = strtolower(trim((string) $this->_langue));
        if (isset(self::$_langues[$lg])) {
            return self::$_langues[$lg];
        }
        if (preg_match("#^[a-z]{2}(-[a-z]{2})?$#", $lg)) {
            $parts = explode("-", $lg);
            return (count($parts) === 2 ? $parts[0] . "-" . strtoupper($parts[1]) : $lg);
        }
        return "auto";
    }

    /**
     * Applique les suggestions (premier remplacement de chaque correspondance), de la fin vers le début pour conserver les offsets
     * @param string $txt Texte d'origine
     * @param array $matches Correspondances renvoyées par LanguageTool
     * @return string Texte corrigé
     */
    private static function appliquer($txt, $matches) {
        $corrections = [];
        foreach ($matches as $m) {
            if (!isset($m["offset"], $m["length"]) or empty($m["replacements"][0]["value"])) {
                continue;
            }
            $corrections[] = [(int) $m["offset"], (int) $m["length"], (string) $m["replacements"][0]["value"]];
        }
        usort($corrections, function ($a, $b) {
            return $b[0] <=> $a[0];
        });
        foreach ($corrections as $c) {
            $debut = self::utf16_vers_octet($txt, $c[0]);
            $fin = self::utf16_vers_octet($txt, $c[0] + $c[1]);
            $txt = substr($txt, 0, $debut) . $c[2] . substr($txt, $fin);
        }
        return $txt;
    }

    /**
     * Convertit un offset UTF-16 (LanguageTool) en offset en octets UTF-8
     * @param string $txt Texte UTF-8
     * @param int $cible Position UTF-16
     * @return int Position en octets
     */
    private static function utf16_vers_octet($txt, $cible) {
        $octet = 0;
        $utf16 = 0;
        $longueur = strlen($txt);
        while ($octet < $longueur and $utf16 < $cible) {
            $c = ord($txt[$octet]);
            if ($c < 0x80) {
                $utf16++;
                $octet++;
            } elseif ($c < 0xE0) {
                $utf16++;
                $octet += 2;
            } elseif ($c < 0xF0) {
                $utf16++;
                $octet += 3;
            } else {
                $utf16 += 2;
                $octet += 4;
            }
        }
        return min($octet, $longueur);
    }

}
