<?php

/**
 * Cette classe permet de gerer les clients connecté au serveur websocket
 * (cf webserver_server.class.php)
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class websocket_client {

    /**
     * Liste des clients connecté
     * @var websocket_client[] Liste des clients connecté
     */
    public static $clients = [];

    /**
     * ID du socket
     * @var int ID du socket
     */
    private $_id;

    /**
     * Flux de la connexion (null une fois le client fermé)
     * @var resource|null Flux
     */
    private $_socket;

    /**
     * Identifiant utilisateur
     * @var int Identifiant utilisateur
     */
    private $_user = 0;

    /**
     * IP
     * @var string IP
     */
    private $_ip;

    /**
     * Indique si le client semble être un navigateur (renseigné à la poignée de main).
     * Ce n'est qu'une indication, pas une mesure de sécurité : un client CLI peut imiter un navigateur.
     * Le contrôle d'accès réel doit vérifier la session ou un jeton.
     * @var boolean true si le client semble être un navigateur
     */
    private $_isBrowser = false;

    /**
     * Octets reçus et pas encore décodés en trames
     * @var string Octets reçus
     */
    private $_buffer = "";

    /**
     * Message en cours de réassemblage (trames fragmentées), null s'il n'y en a pas
     * @var array|null ["opcode" => int, "data" => string]
     */
    private $_fragments = null;

    /**
     * Cette classe permet de gerer les clients connecté au serveur websocket
     * (cf webserver_server.class.php)
     * 
     * @param resource $socket Flux de la connexion
     */
    public function __construct($socket) {
        $this->_id = (int) $socket;
        $this->_socket = $socket;
        $this->_ip = self::peer_ip($socket);
        self::$clients[$this->_id] = $this;
    }

    /**
     * Retourne l'IP distante d'un flux (chaîne vide si inconnue)
     * @param resource $socket Flux
     * @return string IP
     */
    private static function peer_ip($socket) {
        $name = (is_resource($socket) ? @stream_socket_get_name($socket, true) : false);
        if (empty($name)) {
            return "";
        }
        $ip = substr($name, 0, (int) strrpos($name, ":"));
        return trim($ip, "[]");
    }

    /**
     * Retourne l'ID du socket
     * @return int ID du socket
     */
    public function get_id() {
        return $this->_id;
    }

    /**
     * Retourne le socket
     * @return resource|null Flux (null si le client est fermé)
     */
    public function get_socket() {
        return $this->_socket;
    }

    /**
     * Retourne l'identifiant utilisateur
     * @return int identifiant utilisateur
     */
    public function get_user() {
        return $this->_user;
    }

    /**
     * Retourne l'IP du client
     * @return string IP
     */
    public function get_ip() {
        return $this->_ip;
    }

    /**
     * Retourne si le client semble être un navigateur ou non.
     * Indication seulement, pas une mesure de sécurité : un client CLI peut imiter un navigateur.
     * Le contrôle d'accès réel doit vérifier la session ou un jeton.
     *
     * @return boolean True si le client semble être un navigateur, sinon false
     */
    public function get_isBrowser() {
        return $this->_isBrowser;
    }

    /**
     * Retourne les octets reçus et pas encore décodés
     * @return string Octets reçus
     */
    public function get_buffer() {
        return $this->_buffer;
    }

    /**
     * Ajoute des octets reçus au tampon de réception
     * @param string $data Octets reçus
     */
    public function append_buffer($data) {
        $this->_buffer .= $data;
    }

    /**
     * Remplace le tampon de réception
     * @param string $buffer Octets restants à décoder
     */
    public function set_buffer($buffer) {
        $this->_buffer = $buffer;
    }

    /**
     * Retourne le message fragmenté en cours de réassemblage
     * @return array|null ["opcode" => int, "data" => string], null s'il n'y en a pas
     */
    public function get_fragments() {
        return $this->_fragments;
    }

    /**
     * Définit le message fragmenté en cours de réassemblage
     * @param array|null $fragments ["opcode" => int, "data" => string], null pour l'effacer
     */
    public function set_fragments($fragments) {
        $this->_fragments = $fragments;
    }

    /**
     * Definit le socket du client
     * @param resource $socket Flux de la connexion
     */
    public function set_socket($socket) {
        unset(self::$clients[$this->_id]);
        $this->_id = (int) $socket;
        $this->_socket = $socket;
        self::$clients[$this->_id] = $this;
    }

    /**
     * Definit l'identifiant utilisateur
     * @param int $user identifiant utilisateur
     */
    public function set_user($user) {
        $this->_user = $user;
    }

    /**
     * Definit l'IP du client
     * @param string $_ip IP du client
     */
    public function set_ip($_ip) {
        $this->_ip = $_ip;
    }

    /**
     * Définit si le client semble être un navigateur ou non (true/false).
     * Indication seulement, pas une mesure de sécurité : un client CLI peut imiter un navigateur.
     * Le contrôle d'accès réel doit vérifier la session ou un jeton.
     * @param boolean $isBrowser le client semble être un navigateur ou non (true/false)
     */
    public function set_isBrowser($isBrowser) {
        $this->_isBrowser = $isBrowser;
    }

    /**
     * Recherche un client
     * 
     * @param string $attr Atribut
     * @param mixed $value Valeur
     * @return boolean|websocket_client le client trouvé (false si non trouvé)
     */
    private static function getClientFrom($attr, $value) {
        foreach (self::$clients as $client) {
            $getter = "get_{$attr}";
            if ($client->$getter() == $value) {
                return $client;
            }
        }
        return false;
    }

    /**
     * Recherche une liste de clients 
     * 
     * @param string $attr Atribut
     * @param mixed $value Valeur
     * @return websocket_client[] Liste de clients trouvé
     */
    private static function getClientsFrom($attr, $value) {
        $clients = [];
        foreach (self::$clients as $client) {
            $getter = "get_{$attr}";
            if ($client->$getter() == $value) {
                $clients[] = $client;
            }
        }
        return $clients;
    }

    /**
     * Retourne le client avec l'ID specifié (false si non trouvé)
     * 
     * @param int $id ID socket
     * @return boolean|websocket_client le client
     */
    public static function getClientFromID($id) {
        return self::getClientFrom("id", $id);
    }

    /**
     * Retourne le client avec le socket specifié (false si non trouvé)
     * 
     * @param resource $socket Flux
     * @return boolean|websocket_client le client
     */
    public static function getClientFromSocket($socket) {
        return self::getClientFrom("socket", $socket);
    }

    /**
     * Retourne les clients lié a l'identifiant utilisateur specifié 
     * note : un utilisateur peux avoir plusieurs sockets en cours
     * 
     * @param int $user Identifiant utilisateur
     * @return websocket_client[] Les Clients
     */
    public static function getClientsFromUser($user) {
        return self::getClientsFrom("user", $user);
    }

    /**
     * Retourne les clients avec l'ip specifié 
     * note : un utilisateur peux avoir plusieurs sockets en cours avec la meme IP
     * 
     * @param string $ip IP
     * @return websocket_client[] Les Clients
     */
    public static function getClientsFromIP($ip) {
        return self::getClientsFrom("ip", $ip);
    }

    /**
     * Retourne la liste complete des sockets connecté
     * @return array Liste complete des sockets connecté
     */
    public static function get_sockets_list() {
        $array = [];
        foreach (self::$clients as $client) {
            $array[] = $client->get_socket();
        }
        return $array;
    }

    /**
     * Envoie un message au client
     *
     * @param string $message Message
     */
    public function write($message) {
        self::writeTo($this, $message);
    }

    /**
     * Envoie un message a un client
     *
     * @param websocket_client $client Le client destinataire
     * @param string $message Message
     */
    public static function writeTo($client, $message) {
        self::send_raw($client, websocket_server::seal($message));
    }

    /**
     * Envoie des octets bruts à un client (poignée de main, trames de contrôle), en gérant les écritures partielles.
     * Le client est déconnecté si l'écriture échoue ou dépasse le délai total de websocket_server::SEND_TIMEOUT secondes.
     *
     * @param websocket_client $client Le client destinataire
     * @param string $data Octets à envoyer
     * @return boolean true si tout a été envoyé
     */
    public static function send_raw($client, $data) {
        if (!is_resource($client->_socket)) {
            return false;
        }
        $total = strlen($data);
        $sent = 0;
        $deadline = microtime(true) + websocket_server::SEND_TIMEOUT;
        stream_set_blocking($client->_socket, true);
        while ($sent < $total) {
            $remaining = $deadline - microtime(true);
            if ($remaining > 0) {
                stream_set_timeout($client->_socket, (int) $remaining, (int) (fmod($remaining, 1) * 1000000));
            }
            $written = ($remaining > 0 ? @fwrite($client->_socket, substr($data, $sent, 1024 ** 2)) : false);
            if (empty($written)) {
                self::disconnect($client);
                return false;
            }
            $sent += $written;
        }
        stream_set_blocking($client->_socket, false);
        return true;
    }

    /**
     * Déconnecte le client (sans erreur s'il est déjà fermé)
     */
    public function close() {
        self::disconnect($this);
    }

    /**
     * Déconnecte un client (sans erreur s'il est déjà fermé)
     *  
     * @param websocket_client $client Client a déconnecter
     */
    public static function disconnect($client) {
        if (is_resource($client->_socket)) {
            @stream_socket_shutdown($client->_socket, STREAM_SHUT_RDWR);
            @fclose($client->_socket);
        }
        $client->_socket = null;
        unset(self::$clients[$client->_id]);
    }
}
