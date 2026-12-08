<?php

/**
 * Cette classe permet de faire appel a ScraperAPI
 *
 * https://scraperapi.com
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class scraperapi {

    /**
     * Clé API de ScraperAPI
     * @var string Clé API de ScraperAPI
     */
    private $_api_key;

    /**
     * Cette classe permet de faire appel a ScraperAPI
     *
     * https://scraperapi.com
     * @param string $api_key Clé API de ScraperAPI
     */
    public function __construct($api_key) {
        $this->_api_key = $api_key;
    }

    /**
     * Retourne le HTML de l'URL cible
     *
     * @param string $url URL à scraper (http ou https)
     * @return string|false HTML de l'URL cible ou false en cas d'erreur
     */
    public function get($url) {
        return self::getHTML($this->_api_key, $url);
    }

    /**
     * Retourne le HTML de l'URL cible
     *
     * @param string $api_key Clé API de ScraperAPI
     * @param string $url URL à scraper (http ou https)
     * @return string|false HTML de l'URL cible ou false en cas d'erreur
     */
    public static function getHTML($api_key, $url) {
        $scheme = strtolower((string) parse_url((string) $url, PHP_URL_SCHEME));
        if (empty($api_key) or !in_array($scheme, ["http", "https"], true)) {
            return false;
        }
        $ch = curl_init("https://api.scraperapi.com/?" . http_build_query([
            "api_key" => (string) $api_key,
            "url" => (string) $url,
        ], "", "&", PHP_QUERY_RFC3986));
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_TIMEOUT => 70,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_SSL_VERIFYHOST => 2,
            CURLOPT_USERAGENT => "DWF-scraperapi/1.0",
        ]);
        $html = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        if (\PHP_VERSION_ID < 80500) {
            curl_close($ch);
        }
        unset($ch);
        return ($html === false or $code !== 200) ? false : $html;
    }

}
