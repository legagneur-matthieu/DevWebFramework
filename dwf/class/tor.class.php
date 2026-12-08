<?php

/**
 * Cette classe permet de récuperer une ressource en passant par tor
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class tor {

    /**
     * IP du proxy tor
     * @var string IP du proxy tor
     */
    private $_host;

    /**
     * Port du proxy tor
     * @var int Port du proxy tor
     */
    private $_port;

    /**
     * Dernière erreur cURL
     * @var string Dernière erreur cURL
     */
    private $_error = "";

    /**
     * Cette classe permet de récuperer une ressource en passant par tor
     * @param string $host IP du proxy tor (SOCKS5)
     * @param int $port Port du proxy tor
     */
    public function __construct($host = "127.0.0.1", $port = 9050) {
        $this->_host = $host;
        $this->_port = (int) $port;
    }

    /**
     * Récupère une ressource http ou https via tor
     * @param string $url URL de la ressource à récuperer
     * @return string|false Ressource ou false en cas d'erreur
     */
    public function wget($url) {
        $this->_error = "";
        $scheme = strtolower((string) parse_url((string) $url, PHP_URL_SCHEME));
        if (!in_array($scheme, ["http", "https"], true)) {
            $this->_error = "Schéma non autorisé";
            return false;
        }
        $ch = curl_init();
        curl_setopt_array($ch, [
            CURLOPT_URL => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_PROXY => "{$this->_host}:{$this->_port}",
            CURLOPT_PROXYTYPE => CURLPROXY_SOCKS5_HOSTNAME,
            CURLOPT_PROTOCOLS => CURLPROTO_HTTP | CURLPROTO_HTTPS,
            CURLOPT_CONNECTTIMEOUT => 15,
            CURLOPT_TIMEOUT => 60,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_SSL_VERIFYHOST => 2,
        ]);
        $output = curl_exec($ch);
        if ($output === false) {
            $this->_error = curl_error($ch);
        }
        if (\PHP_VERSION_ID < 80500) {
            curl_close($ch);
        }
        unset($ch);
        return $output;
    }

    /**
     * Retourne la dernière erreur de wget()
     * @return string Dernière erreur (vide si aucune)
     */
    public function get_error() {
        return $this->_error;
    }
}
