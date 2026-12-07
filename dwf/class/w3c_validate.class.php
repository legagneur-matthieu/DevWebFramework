<?php

/**
 * Cette classe permet de vérifier qu'une page ou un fragment HTML respecte les normes W3C
 * (API Nu, https://validator.w3.org/nu/?out=json, sans clé)
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class w3c_validate {

    /**
     * URL de l'API Nu (JSON)
     * @var string URL
     */
    const API = "https://validator.w3.org/nu/?out=json";

    /**
     * Délai maximal de connexion, en secondes
     * @var int Délai en secondes
     */
    const CONNECT_TIMEOUT = 5;

    /**
     * Délai maximal d'une requête, en secondes
     * @var int Délai en secondes
     */
    const TIMEOUT = 20;

    /**
     * User-Agent identifiant l'outil (exigé par le validateur)
     * @var string User-Agent
     */
    const USER_AGENT = "DWF-w3c_validate/1.0 (DevWebFramework; https://validator.w3.org/docs/api.html; contact: legagneur.matthieu@gmail.com)";

    /**
     * Valide un fragment ou une page HTML en l'envoyant en POST (Content-Type text/html; charset=utf-8)
     * @param string $html HTML à évaluer
     * @return array|false Tableau JSON décodé (clés "version" et "messages"), false si le validateur est indisponible
     */
    public static function html($html) {
        return self::request(self::API, (string) $html, ["Content-Type: text/html; charset=utf-8"]);
    }

    /**
     * Demande au validateur d'évaluer une URL publique (le validateur la récupère lui-même)
     * @param string $url URL à évaluer (http ou https)
     * @return array|false Tableau JSON décodé, false si l'URL est invalide ou si le validateur est indisponible
     */
    public static function url($url) {
        if (!is_string($url) or !preg_match("#^https?://#i", $url) or !filter_var($url, FILTER_VALIDATE_URL)) {
            return false;
        }
        return self::request(self::API . "&doc=" . rawurlencode($url));
    }

    /**
     * Alias de url() (ancien nom de la méthode)
     * @param string $url URL à évaluer
     * @return array|false Tableau JSON décodé, false en cas d'échec
     */
    public static function validate_from_url($url) {
        return self::url($url);
    }

    /**
     * Appelle l'API Nu et décode la réponse JSON
     * @param string $url URL de l'API
     * @param string|null $body Corps de la requête (POST), null pour un GET
     * @param array $headers En-têtes supplémentaires
     * @return array|false Réponse décodée, false en cas d'échec
     */
    private static function request($url, $body = null, $headers = []) {
        $ch = curl_init($url);
        $options = [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_ENCODING => "",
            CURLOPT_CONNECTTIMEOUT => self::CONNECT_TIMEOUT,
            CURLOPT_TIMEOUT => self::TIMEOUT,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_USERAGENT => self::USER_AGENT,
            CURLOPT_HTTPHEADER => array_merge(["Accept: application/json"], $headers),
        ];
        if ($body !== null) {
            $options[CURLOPT_POST] = true;
            $options[CURLOPT_POSTFIELDS] = $body;
        }
        curl_setopt_array($ch, $options);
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
        if (!is_array($result) or !isset($result["messages"]) or !is_array($result["messages"])) {
            return false;
        }
        return $result;
    }

}
