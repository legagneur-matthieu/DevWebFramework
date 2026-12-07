<?php

/**
 * Cette classe permet de lancer un websocket (serveur)
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class websocket_server {

    /**
     * Délai (en secondes) laissé à un nouveau client pour envoyer sa requête de poignée de main
     * @var int Délai en secondes
     */
    const HANDSHAKE_TIMEOUT = 2;

    /**
     * Délai (en secondes) maximal d'une écriture vers un client avant de le déconnecter
     * @var int Délai en secondes
     */
    const SEND_TIMEOUT = 5;

    /**
     * Taille maximale (en octets) d'un message, trames fragmentées comprises
     * @var int Taille maximale en octets
     */
    const MAX_MESSAGE = 16 * 1024 ** 2;

    /**
     * GUID de la RFC 6455 utilisé pour calculer Sec-WebSocket-Accept
     * @var string GUID
     */
    const GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";

    /**
     * Socket du serveur
     * @var Socket Socket du serveur
     */
    public static $server_socket = false;

    /**
     * Cette classe permet de lancer un websocket (serveur)
     * 
     * @param int $port Port du serveur (9000 par defaut)
     * @param int $host Host du serveur (0.0.0.0 par defaut)
     */
    public function __construct($port = 9000, $host = "0.0.0.0") {
        if (!@socket_connect($tmpsocket = socket_create(AF_INET, SOCK_STREAM, SOL_TCP), $host, $port)) {
            $this->start($port, $host);
        } else {
            cli::write("WS Server alredy online !\n");
        }
    }

    /**
     * Lance le serveur
     * 
     * @param int $port Port du serveur (9000 par defaut)
     * @param int $host Host du serveur (0.0.0.0 par defaut)
     */
    private function start($port = 9000, $host = "0.0.0.0") {
        self::$server_socket = new websocket_client(socket_create(AF_INET, SOCK_STREAM, SOL_TCP));
        self::$server_socket->set_user("server");
        socket_set_option(self::$server_socket->get_socket(), SOL_SOCKET, SO_REUSEADDR, 1);
        socket_bind(self::$server_socket->get_socket(), $host, $port);
        socket_listen(self::$server_socket->get_socket());
        cli::write(date("Y-m-d H:i:s") . " -> WS Server online !");
        while (true) {
            $socketlist = websocket_client::get_sockets_list();
            socket_select($socketlist, $null, $null, 0, 10);
            if (in_array(self::$server_socket->get_socket(), $socketlist)) {
                $client = new websocket_client(socket_accept(self::$server_socket->get_socket()));
                if ($this->handshake($client)) {
                    self::log($client, "Connected.");
                } else {
                    self::log($client, "Handshake refused.");
                    $client->close();
                }
                unset($socketlist[array_search(self::$server_socket->get_socket(), $socketlist)]);
            }
            foreach ($socketlist as $socket) {
                $client = websocket_client::getClientFromSocket($socket);
                if ($client === false) {
                    continue;
                }
                $received = @socket_recv($client->get_socket(), $data, 256 * 1024, 0);
                if (empty($received)) {
                    self::log($client, "Disconnected.");
                    $client->close();
                    continue;
                }
                $client->append_buffer($data);
                $this->read_frames($client);
            }
        }
        self::$server_socket->close();
    }

    /**
     * Fait la poignée de main HTTP Upgrade (RFC 6455) avec un nouveau client
     * 
     * @param websocket_client $client Le client
     * @return boolean true si la poignée de main est valide (réponse 101 envoyée), sinon false (réponse 400 envoyée)
     */
    private function handshake($client) {
        $socket = $client->get_socket();
        socket_set_option($socket, SOL_SOCKET, SO_RCVTIMEO, ["sec" => self::HANDSHAKE_TIMEOUT, "usec" => 0]);
        socket_set_option($socket, SOL_SOCKET, SO_SNDTIMEO, ["sec" => self::SEND_TIMEOUT, "usec" => 0]);
        $request = "";
        $deadline = microtime(true) + self::HANDSHAKE_TIMEOUT;
        while (!str_contains($request, "\r\n\r\n") and strlen($request) < 16384 and microtime(true) < $deadline) {
            $part = @socket_read($socket, 4096);
            if ($part === false or $part === "") {
                break;
            }
            $request .= $part;
            if (strlen($request) >= 4 and !str_starts_with($request, "GET ")) {
                break;
            }
        }
        socket_set_option($socket, SOL_SOCKET, SO_RCVTIMEO, ["sec" => 0, "usec" => 0]);
        $headers = [];
        foreach (explode("\r\n", $request) as $line) {
            if (str_contains($line, ":")) {
                list($name, $value) = explode(":", $line, 2);
                $headers[strtolower(trim($name))] = trim($value);
            }
        }
        $key = (isset($headers["sec-websocket-key"]) ? $headers["sec-websocket-key"] : "");
        if (str_starts_with($request, "GET ") and str_contains($request, "\r\n\r\n") and isset($headers["upgrade"]) and strtolower($headers["upgrade"]) === "websocket" and isset($headers["connection"]) and str_contains(strtolower($headers["connection"]), "upgrade") and isset($headers["sec-websocket-version"]) and $headers["sec-websocket-version"] === "13" and preg_match("#^[A-Za-z0-9+/]{22}==$#", $key)) {
            $client->set_isBrowser($this->browser_hint($headers));
            return websocket_client::send_raw($client, "HTTP/1.1 101 Switching Protocols\r\n" .
                            "Upgrade: websocket\r\n" .
                            "Connection: Upgrade\r\n" .
                            "Sec-WebSocket-Accept: " . base64_encode(sha1($key . self::GUID, true)) .
                            "\r\n\r\n");
        }
        websocket_client::send_raw($client, "HTTP/1.1 400 Bad Request\r\nConnection: close\r\nSec-WebSocket-Version: 13\r\nContent-Length: 0\r\n\r\n");
        return false;
    }

    /**
     * Indique si les en-têtes de la poignée de main font penser à un navigateur.
     * Indication seulement, pas une mesure de sécurité : un client CLI peut imiter ces en-têtes.
     * Le contrôle d'accès réel doit vérifier la session ou un jeton.
     * Un en-tête X-DWF-Client: cli désigne un client CLI (websocket_request).
     * Sinon, la présence d'Origin, ou un User-Agent typique de navigateur, sont des indices.
     *
     * @param array $headers En-têtes HTTP (noms en minuscules)
     * @return boolean true si le client semble être un navigateur
     */
    private function browser_hint($headers) {
        if (!empty($headers["x-dwf-client"]) && strtolower($headers["x-dwf-client"]) === "cli") {
            return false;
        }
        if (!empty($headers["origin"])) {
            return true;
        }
        if (!empty($headers["user-agent"]) && preg_match("#Mozilla|Chrome|Safari|Firefox|Edg|Opera#i", $headers["user-agent"])) {
            return true;
        }
        return false;
    }

    /**
     * Décode les trames complètes présentes dans le tampon d'un client (masque obligatoire, fragmentation, ping, close)
     * 
     * @param websocket_client $client Le client
     */
    private function read_frames($client) {
        while ($client->get_socket() instanceof Socket and strlen($buffer = $client->get_buffer()) >= 2) {
            $fin = (ord($buffer[0]) & 0x80) !== 0;
            $rsv = ord($buffer[0]) & 0x70;
            $opcode = ord($buffer[0]) & 0x0f;
            $masked = (ord($buffer[1]) & 0x80) !== 0;
            $length = ord($buffer[1]) & 0x7f;
            $offset = 2;
            if ($length == 126) {
                if (strlen($buffer) < 4) {
                    return;
                }
                $length = unpack("n", substr($buffer, 2, 2))[1];
                $offset = 4;
            } elseif ($length == 127) {
                if (strlen($buffer) < 10) {
                    return;
                }
                $length = unpack("J", substr($buffer, 2, 8))[1];
                $offset = 10;
            }
            if (!$masked or $rsv !== 0 or ($opcode > 2 and $opcode < 8) or $opcode > 10 or ($opcode >= 8 and (!$fin or $length > 125))) {
                $this->fail($client, 1002, "Protocol error");
                return;
            }
            if ($length < 0 or $length > self::MAX_MESSAGE) {
                $this->fail($client, 1009, "Message too big");
                return;
            }
            if (strlen($buffer) < $offset + 4 + $length) {
                return;
            }
            $payload = self::apply_mask(substr($buffer, $offset + 4, $length), substr($buffer, $offset, 4));
            $client->set_buffer((string) substr($buffer, $offset + 4 + $length));
            unset($buffer);
            $this->handle_frame($client, $fin, $opcode, $payload);
        }
    }

    /**
     * Traite une trame décodée : message texte (éventuellement fragmenté), ping, pong ou close
     * 
     * @param websocket_client $client Le client
     * @param boolean $fin Dernière trame du message
     * @param int $opcode Code opération (0 continuation, 1 texte, 2 binaire, 8 close, 9 ping, 10 pong)
     * @param string $payload Données de la trame
     */
    private function handle_frame($client, $fin, $opcode, $payload) {
        switch ($opcode) {
            case 8:
                self::log($client, "Disconnected.");
                websocket_client::send_raw($client, self::frame(8, strlen($payload) >= 2 ? substr($payload, 0, 2) : pack("n", 1000)));
                $client->close();
                return;
            case 9:
                websocket_client::send_raw($client, self::frame(10, $payload));
                return;
            case 10:
                return;
            case 2:
                $this->fail($client, 1003, "Binary frames are not supported");
                return;
        }
        $fragments = $client->get_fragments();
        if ($opcode === 1) {
            if ($fragments !== null) {
                $this->fail($client, 1002, "Protocol error");
                return;
            }
            $fragments = ["opcode" => 1, "data" => ""];
        } elseif ($fragments === null) {
            $this->fail($client, 1002, "Protocol error");
            return;
        }
        $fragments["data"] .= $payload;
        if (strlen($fragments["data"]) > self::MAX_MESSAGE) {
            $this->fail($client, 1009, "Message too big");
            return;
        }
        if (!$fin) {
            $client->set_fragments($fragments);
            return;
        }
        $client->set_fragments(null);
        if (!preg_match("//u", $fragments["data"])) {
            $this->fail($client, 1007, "Invalid UTF-8");
            return;
        }
        $this->exec($client, $fragments["data"]);
    }

    /**
     * Ferme la connexion d'un client avec une trame close et un code d'erreur
     * 
     * @param websocket_client $client Le client
     * @param int $code Code de fermeture (RFC 6455, section 7.4)
     * @param string $reason Raison courte
     */
    private function fail($client, $code, $reason) {
        self::log($client, "Closed ({$code}) : {$reason}");
        websocket_client::send_raw($client, self::frame(8, pack("n", $code) . $reason));
        $client->close();
    }

    /**
     * Execute la requete d'un client
     * 
     * @param websocket_client $client Le client
     * @param string $message La requete.
     */
    private function exec($client, $message) {
        $message = json_decode($message, true);
        if (is_array($message) and isset($message["action"]) and is_string($message["action"])) {
            $action = strtr($message["action"], ["." => "", "/" => "", "\\" => ""]);
            if ($action == "auth") {
                if (isset($message["token"]) and !empty(trim($message["token"]))) {
                    $this->authentificate($client, $message["token"]);
                } else {
                    self::log($client, "Auth fail : Empty token");
                    $client->write('{"auth":false,"message":"Empty token"}');
                }
            } else {
                if (preg_match("#^[A-Za-z_][A-Za-z0-9_]*$#", $action) and file_exists("./{$action}.ws.php")) {
                    self::log($client, $message["action"]);
                    new $action($client, $message);
                } else {
                    $error = "Action not found : {$action}";
                    self::log($client, $error);
                    $client->write(json_encode(["error" => $error]));
                }
            }
        } else {
            $client->write(json_encode(["error" => "No action sended !"]));
        }
    }

    /**
     * Affiche un log concernant un client dans le terminal (pour debug)
     *
     * @param websocket_client $client Client concerné
     * @param string $logtxt le texte du log
     */
    public static function log($client, $logtxt) {
        cli::write(date("Y-m-d H:i:s") . " -> Client #{$client->get_id()} [{$client->get_ip()}] (User {$client->get_user()}) : {$logtxt}");
    }

    /**
     * Applique le masque d'une trame (opération symétrique : masque ou démasque)
     *
     * @param string $payload Données
     * @param string $mask Masque de 4 octets
     * @return string Données masquées ou démasquées
     */
    public static function apply_mask($payload, $mask) {
        $length = strlen($payload);
        if ($length === 0) {
            return "";
        }
        return $payload ^ substr(str_repeat($mask, intdiv($length, 4) + 1), 0, $length);
    }

    /**
     * Construit une trame non masquée (serveur vers client), longueur sur 7, 16 ou 64 bits
     *
     * @param int $opcode Code opération (1 texte, 8 close, 9 ping, 10 pong)
     * @param string $payload Données
     * @return string Trame prête à être envoyée
     */
    public static function frame($opcode, $payload = "") {
        $length = strlen($payload);
        if ($length <= 125) {
            $header = pack("CC", 0x80 | $opcode, $length);
        } elseif ($length < 65536) {
            $header = pack("CCn", 0x80 | $opcode, 126, $length);
        } else {
            $header = pack("CCJ", 0x80 | $opcode, 127, $length);
        }
        return $header . $payload;
    }

    /**
     * Scelle un message texte a destination d'un client
     * 
     * @param string $message Message a sceller
     * @return string Trame texte
     */
    public static function seal($message) {
        return self::frame(1, (string) $message);
    }

    /**
     * Retourne un token pour authentifier l'utilisateur sur les websocket
     * 
     * @return string Token
     */
    public static function auth() {
        if (session::get_auth()) {
            entity_generator::generate([
                "ws_token" => [
                    ["id", "int", true],
                    ["user", "user", false],
                    ["token", "string", false]
                ]
            ]);
            $col = ws_token::get_collection("user=:user", [":user" => (int) session::get_user_id()]);
            if (count($col) == 0) {
                ws_token::ajout(session::get_user_id(), "");
                $col = ws_token::get_collection("user=:user", [":user" => (int) session::get_user_id()]);
            }
            $user = $col[0];
            $rand = rand();
            $token = application::hash(uniqid("{$user->get_id()}{$rand}{$user->get_user()->get_id()}_"));
            $user->set_token($token);
            return $token;
        }
        return "";
    }

    /**
     * Authentifie le client
     * @param websocket_client $client Websocket client
     * @param string $token Token d'authentification
     */
    private function authentificate($client, $token) {
        $ws_token = ws_token::get_collection("token=:token", [":token" => (string) $token]);
        $count = count($ws_token);
        if ($count == 0) {
            self::log($client, "Auth fail : Invalid token");
            $client->write('{"auth":false,"message":"Invalid token"}');
        } elseif ($count == 1) {
            $client->set_user($ws_token[0]->get_user()->get_id());
            $ws_token[0]->set_token("");
            $ws_token[0]->update();
            self::log($client, "Auth Success");
            $client->write('{"auth":true,"message":"OK"}');
        } else {
            self::log($client, "Auth fail : Token conflict");
            $client->write('{"auth":false,"message":"Token conflict"}');
        }
    }
}
