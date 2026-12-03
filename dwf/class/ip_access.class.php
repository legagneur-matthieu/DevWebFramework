<?php

/**
 * Cette classe sert à blacklister une liste de plages d'adresses IP en les redirigeant vers un autre site
 * 
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com> 
 */
class ip_access {

    /**
     * Liste des plages d'adresses IP à blacklister
     * 
     * @var array Liste des plages d'adresses IP à blacklister
     */
    private $_ips;

    /**
     * Url de redirection
     * 
     * @var string Url de redirection
     */
    private $_redir;

    /**
     * Cette classe sert à blacklister une liste de plages d'adresses IP en les redirigeant vers un autre site
     * 
     * 
     * @param array $array_ip liste des plages d'adresses IP à blacklister array(array(début,fin),...);
     * @param string $error_redir url de redirection (duckduckgo par defaut)
     */
    public function __construct($array_ip, $error_redir = "http://duckduckgo.com/") {
        $this->_ips = $array_ip;
        $this->_redir = $error_redir;
        $find = false;
        $addr = (isset($_SERVER["REMOTE_ADDR"]) ? $_SERVER["REMOTE_ADDR"] : "");
        if (filter_var($addr, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4)) {
            $remote_addr = $this->ipv4_to_int($addr);
            if (!empty($remote_addr)) {
                foreach ($this->_ips as $value) {
                    $debut = $this->ipv4_to_int($value[0]);
                    $fin = $this->ipv4_to_int($value[1]);
                    if (!empty($debut) and !empty($fin) and $debut <= $remote_addr and $fin >= $remote_addr) {
                        $find = true;
                    }
                }
            }
        } elseif ($addr != "::1") {
            $remote_addr = $this->ipv6_to_int($addr);
            if (!empty($remote_addr)) {
                foreach ($this->_ips as $value) {
                    $debut = $this->ipv6_to_int($value[0]);
                    $fin = $this->ipv6_to_int($value[1]);
                    if (!empty($debut) and !empty($fin) and $debut <= $remote_addr and $fin >= $remote_addr) {
                        $find = true;
                    }
                }
            }
        }
        if ($find) {
            $this->redir();
        }
    }

    /**
     * Formate l'adresse IPv4 entrée en paramètre
     * 
     * @param string $ip ip v4 à formater
     * @return string ip formatée
     */
    private function ipv4_to_int($ip) {
        $parts = explode(".", $ip);
        if (count($parts) != 4) {
            return "";
        }
        $n_ip = "";
        foreach ($parts as $d) {
            if (!is_numeric($d) or $d < 0 or $d > 255) {
                return "";
            }
            if ($d < 10) {
                $d = "00" . $d;
            } elseif ($d < 100) {
                $d = "0" . $d;
            }
            $n_ip .= $d;
        }
        return $n_ip;
    }

    /**
     * Formate l'adresse IPv6 entrée en paramètre
     * 
     * @param string $ip ip v6 à formater
     * @return string ip formatée
     */
    private function ipv6_to_int($ip) {
        $bin = inet_pton($ip);
        return ($bin !== false ? bin2hex($bin) : "");
    }

    /**
     * Script de redirection
     */
    private function redir() {
        ?>
        <script type="text/javascript" nonce="<?= csp::get_nonce() ?>">
            window.location = <?= js::secure_var($this->_redir); ?>;
        </script>
        <?php
        exit();
    }

}
