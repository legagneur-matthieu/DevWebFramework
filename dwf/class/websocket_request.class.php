<?php

/**
 * Cette classe parmet de lancer des requettes au websocket depuis le projet
 * (client websocket RFC 6455 : poignée de main HTTP Upgrade, trames masquées, fragmentation, ping et close)
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class websocket_request {

    /**
     * Taille maximale (en Mo) d'un message accepté par défaut
     * @var int Taille maximale en Mo
     */
    const MAX_MO = 16;

    /**
     * Flux de la connexion (false si la connexion a échoué ou est fermée)
     * @var resource|false Flux de la connexion
     */
    private $_socket = false;

    /**
     * Octets reçus et pas encore décodés
     * @var string Octets reçus
     */
    private $_buffer = "";

    /**
     * Cette classe parmet de lancer des requettes au websocket depuis le projet.
     * En SSL, le certificat est vérifié. Sur localhost, un certificat auto-signé est accepté
     * seulement s'il s'agit de celui du serveur (websocket_server::ssl_files()).
     * 
     * @param string $host IP du serveur
     * @param int $port Port du serveur
     * @param int $timeout Délai maximal de connexion et de poignée de main, en secondes
     * @param boolean|null $ssl TLS (wss), null pour config::$_WS_ssl
     */
    public function __construct($host = "127.0.0.1", $port = 9000, $timeout = 5, $ssl = null) {
        $ssl = ($ssl === null ? websocket_server::ssl_enabled() : (bool) $ssl);
        $address = (str_contains($host, ":") ? "[{$host}]" : $host) . ":" . (int) $port;
        $socket = @stream_socket_client(($ssl ? "tls://" : "tcp://") . $address, $errno, $errstr, $timeout, STREAM_CLIENT_CONNECT, stream_context_create(["ssl" => self::ssl_options($host)]));
        if ($socket) {
            $this->_socket = $socket;
            if (!$this->handshake($host, $port, $timeout)) {
                $this->abort();
            }
        }
    }

    /**
     * Options TLS du client : vérification par les autorités du système, ou épinglage du certificat
     * auto-signé du serveur quand le host est local
     * @param string $host Host du serveur
     * @return array Options du contexte ssl
     */
    private static function ssl_options($host) {
        $options = ["verify_peer" => true, "verify_peer_name" => true, "allow_self_signed" => false, "peer_name" => trim($host, "[]"), "crypto_method" => STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT];
        if (in_array(trim($host, "[]"), ["localhost", "127.0.0.1", "::1"], true)) {
            $files = websocket_server::ssl_files(false);
            if ($files !== false and $files["self_signed"]) {
                $options["cafile"] = $files["cert"];
                $options["verify_peer_name"] = false;
            } elseif ($files !== false) {
                $x509 = @openssl_x509_parse((string) @file_get_contents($files["cert"]));
                $options["peer_name"] = (string) ($x509["subject"]["CN"] ?? $options["peer_name"]);
            }
        }
        return $options;
    }

    /**
     * Indique si la connexion est ouverte
     * @return boolean true si la connexion est ouverte
     */
    public function is_connected() {
        return is_resource($this->_socket);
    }

    /**
     * Envoie la requête HTTP Upgrade et vérifie la réponse 101 et Sec-WebSocket-Accept
     * @param string $host IP du serveur
     * @param int $port Port du serveur
     * @param int $timeout Délai maximal en secondes
     * @return boolean true si la poignée de main est valide
     */
    private function handshake($host, $port, $timeout) {
        $key = base64_encode(random_bytes(16));
        if (!$this->write_all("GET / HTTP/1.1\r\nHost: {$host}:{$port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {$key}\r\nSec-WebSocket-Version: 13\r\nX-DWF-Client: cli\r\n\r\n")) {
            return false;
        }
        $deadline = microtime(true) + $timeout;
        while (!str_contains($this->_buffer, "\r\n\r\n")) {
            if (strlen($this->_buffer) > 16384 or !$this->fill(strlen($this->_buffer) + 1, $deadline)) {
                return false;
            }
        }
        list($head, $rest) = explode("\r\n\r\n", $this->_buffer, 2);
        $this->_buffer = $rest;
        return str_contains($head, " 101 ") and str_contains($head, "Sec-WebSocket-Accept: " . base64_encode(sha1($key . websocket_server::GUID, true)));
    }

    /**
     * Envoi un message texte au serveur websocket (trame masquée, FIN, longueur sur 7, 16 ou 64 bits)
     * @param string $message Message
     * @return boolean true si le message a été envoyé
     */
    public function send($message) {
        return $this->send_frame(1, (string) $message);
    }

    /**
     * Envoi un message au serveur websocket et attend une réponse
     * @param string $message Message
     * @param int $max_mo Taille maximale de la réponse en Mo
     * @param int $timeout Délai maximal d'attente de la réponse, en secondes
     * @return string|false Réponse du serveur websocket, false si le délai est dépassé ou si la connexion est perdue
     */
    public function request($message, $max_mo = self::MAX_MO, $timeout = 10) {
        if (!$this->send($message)) {
            return false;
        }
        return $this->receive($timeout, $max_mo);
    }

    /**
     * Attend le prochain message texte du serveur (répond aux ping, réassemble les trames fragmentées)
     * @param int $timeout Délai maximal d'attente, en secondes
     * @param int $max_mo Taille maximale du message en Mo
     * @return string|false Message, false si le délai est dépassé, si le serveur ferme la connexion ou en cas d'erreur de protocole
     */
    public function receive($timeout = 10, $max_mo = self::MAX_MO) {
        $deadline = microtime(true) + $timeout;
        $max = (int) $max_mo * 1024 ** 2;
        $message = null;
        while ($this->is_connected()) {
            if (!$this->fill(2, $deadline)) {
                return false;
            }
            $fin = (ord($this->_buffer[0]) & 0x80) !== 0;
            $opcode = ord($this->_buffer[0]) & 0x0f;
            $length = ord($this->_buffer[1]) & 0x7f;
            $masked = (ord($this->_buffer[1]) & 0x80) !== 0;
            $offset = 2;
            if ($length == 126) {
                if (!$this->fill(4, $deadline)) {
                    return false;
                }
                $length = unpack("n", substr($this->_buffer, 2, 2))[1];
                $offset = 4;
            } elseif ($length == 127) {
                if (!$this->fill(10, $deadline)) {
                    return false;
                }
                $length = unpack("J", substr($this->_buffer, 2, 8))[1];
                $offset = 10;
            }
            if ($masked or (ord($this->_buffer[0]) & 0x70) !== 0 or $length < 0 or $length > $max) {
                $this->fail_connection($masked ? 1002 : 1009);
                return false;
            }
            if (!$this->fill($offset + $length, $deadline)) {
                return false;
            }
            $payload = substr($this->_buffer, $offset, $length);
            $this->_buffer = (string) substr($this->_buffer, $offset + $length);
            switch ($opcode) {
                case 8:
                    $this->send_frame(8, substr($payload, 0, 2));
                    $this->abort();
                    return false;
                case 9:
                    $this->send_frame(10, $payload);
                    break;
                case 10:
                    break;
                case 1:
                case 2:
                    $message = $payload;
                    if ($fin) {
                        return $message;
                    }
                    break;
                case 0:
                    if ($message === null) {
                        $this->fail_connection(1002);
                        return false;
                    }
                    $message .= $payload;
                    if (strlen($message) > $max) {
                        $this->fail_connection(1009);
                        return false;
                    }
                    if ($fin) {
                        return $message;
                    }
                    break;
                default:
                    $this->fail_connection(1002);
                    return false;
            }
        }
        return false;
    }

    /**
     * Ferme la connexion (trame close, code 1000)
     */
    public function close() {
        if ($this->is_connected()) {
            $this->send_frame(8, pack("n", 1000));
        }
        $this->abort();
    }

    /**
     * Ferme la connexion si ne n'est pas fait
     */
    public function __destruct() {
        $this->close();
    }

    /**
     * Envoie une trame masquée (le masque est obligatoire du client vers le serveur)
     * @param int $opcode Code opération (1 texte, 8 close, 10 pong)
     * @param string $payload Données
     * @return boolean true si la trame a été envoyée
     */
    private function send_frame($opcode, $payload) {
        $length = strlen($payload);
        if ($length <= 125) {
            $header = pack("CC", 0x80 | $opcode, 0x80 | $length);
        } elseif ($length < 65536) {
            $header = pack("CCn", 0x80 | $opcode, 0x80 | 126, $length);
        } else {
            $header = pack("CCJ", 0x80 | $opcode, 0x80 | 127, $length);
        }
        $mask = random_bytes(4);
        return $this->write_all($header . $mask . websocket_server::apply_mask($payload, $mask));
    }

    /**
     * Ferme la connexion avec un code d'erreur
     * @param int $code Code de fermeture (RFC 6455, section 7.4)
     */
    private function fail_connection($code) {
        $this->send_frame(8, pack("n", $code));
        $this->abort();
    }

    /**
     * Ferme le flux sans échange
     */
    private function abort() {
        if (is_resource($this->_socket)) {
            @fclose($this->_socket);
        }
        $this->_socket = false;
        $this->_buffer = "";
    }

    /**
     * Écrit tous les octets sur le flux (écritures partielles gérées)
     * @param string $data Octets à écrire
     * @return boolean true si tout a été écrit
     */
    private function write_all($data) {
        $total = strlen($data);
        $sent = 0;
        while ($sent < $total and is_resource($this->_socket)) {
            stream_set_timeout($this->_socket, websocket_server::SEND_TIMEOUT);
            $written = @fwrite($this->_socket, substr($data, $sent, 1024 ** 2));
            if (empty($written)) {
                $this->abort();
                return false;
            }
            $sent += $written;
        }
        return $sent === $total;
    }

    /**
     * Lit sur le flux jusqu'à avoir au moins $need octets dans le tampon
     * @param int $need Nombre d'octets nécessaires
     * @param float $deadline Heure limite (microtime)
     * @return boolean true si le tampon contient assez d'octets, false si le délai est dépassé ou si la connexion est fermée
     */
    private function fill($need, $deadline) {
        while (strlen($this->_buffer) < $need) {
            $remaining = $deadline - microtime(true);
            if ($remaining <= 0 or !is_resource($this->_socket)) {
                return false;
            }
            stream_set_timeout($this->_socket, 0, (int) (min($remaining, 0.5) * 1000000));
            $chunk = fread($this->_socket, 256 * 1024);
            if (($chunk === false or $chunk === "") and !stream_get_meta_data($this->_socket)["timed_out"]) {
                $this->abort();
                return false;
            }
            $this->_buffer .= (string) $chunk;
        }
        return true;
    }

}
