<?php

/**
 * Cette classe permet de lancer un websocket (serveur)
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class websocket_server {

    /**
     * Délai (en secondes) laissé à un nouveau client pour envoyer son premier message
     * @var int Délai en secondes
     */
    const HANDSHAKE_TIMEOUT = 2;

    /**
     * Taille maximale (en octets) d'une trame acceptée d'un navigateur
     * @var int Taille maximale en octets
     */
    const MAX_FRAME = 8 * 1024 ** 2;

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
                socket_set_option($client->get_socket(), SOL_SOCKET, SO_RCVTIMEO, ["sec" => self::HANDSHAKE_TIMEOUT, "usec" => 0]);
                $message = (string) @socket_read($client->get_socket(), 1 * (1024 ** 2));
                socket_set_option($client->get_socket(), SOL_SOCKET, SO_RCVTIMEO, ["sec" => 0, "usec" => 0]);
                if (strpos($message, "Sec-WebSocket-Key:")) {
                    $res = "HTTP/1.1 101 Switching Protocols\r\n" .
                            "Upgrade: websocket\r\n" .
                            "Connection: Upgrade\r\n" .
                            "Sec-WebSocket-Accept: " .
                            base64_encode(sha1(trim(explode("\n", explode("Sec-WebSocket-Key: ", $message)[1])[0]) . "258EAFA5-E914-47DA-95CA-C5AB0DC85B11", true)) .
                            "\r\n\r\n";
                    $client->write($res);
                    $client->set_isBrowser(true);
                    self::log($client, "Connected.");
                } else {
                    self::log($client, "Connected.");
                    $this->exec($client, $message);
                }
                unset($socketlist[array_search(self::$server_socket->get_socket(), $socketlist)]);
            }
            foreach ($socketlist as $socket) {
                $client = websocket_client::getClientFromSocket($socket);
                if ($client->get_isBrowser()) {
                    if (strlen(@socket_recv($client->get_socket(), $message, 1 * (1024 ** 2), 0))) {
                        $message = self::unseal(self::complete_frame($client->get_socket(), (string) $message));
                        $this->exec($client, $message);
                        continue;
                    }
                    if (@socket_read($client->get_socket(), 1024, PHP_NORMAL_READ) === false) {
                        self::log($client, "Disconnected.");
                        $client->close();
                    }
                } else {
                    if (strlen($message = @socket_read($client->get_socket(), 1 * (1024 ** 2)))) {
                        $this->exec($client, $message);
                    } else {
                        self::log($client, "Disconnected.");
                        $client->close();
                    }
                }
            }
        }
        self::$server_socket->close();
    }

    /**
     * Execute la requete d'un client
     * 
     * @param websocket_client $client Le client
     * @param string $message La requete.
     */
    private function exec($client, $message) {
        if (strlen($message)) {
            $message = json_decode($message, true);
            if (isset($message["action"])) {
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
                $res = json_encode(["error" => "No action sended !"]);
                $client->write($res);
            }
        } else {
            self::log($client, "Disconnected.");
            $client->close();
        }
    }

    /**
     * Affiche un log concernant un client dans le terminal (pour debug)
     *
     * @param websocket_client $client Client concerné
     * @param string $logtxt le texte du log
     */
    public static function log($client, $logtxt) {
        cli::write(date("Y-m-d H:i:s") . " -> " . ($client->get_isBrowser() ? "Browser" : "CLI") . " #{$client->get_id()} [{$client->get_ip()}] (User {$client->get_user()}) : {$logtxt}");
    }

    /**
     * Complète une trame de navigateur reçue en plusieurs morceaux (délai maximal de 1 seconde)
     *
     * @param Socket $socket Socket du client
     * @param string $message Début de la trame déjà reçu
     * @return string Trame complète (ou ce qui a pu être reçu)
     */
    private static function complete_frame($socket, $message) {
        $deadline = microtime(true) + 1;
        while (($total = self::frame_length($message)) !== false and $total <= self::MAX_FRAME and strlen($message) < $total and microtime(true) < $deadline) {
            $read = [$socket];
            $null = null;
            if (socket_select($read, $null, $null, 0, 100000) > 0) {
                $part = "";
                if (empty(@socket_recv($socket, $part, min($total - strlen($message), 1024 ** 2), 0))) {
                    break;
                }
                $message .= $part;
            }
        }
        return $message;
    }

    /**
     * Calcule la taille totale d'une trame d'après son en-tête
     *
     * @param string $message Début de la trame
     * @return int|false Taille totale en octets, false si l'en-tête est incomplet
     */
    private static function frame_length($message) {
        if (!isset($message[1])) {
            return false;
        }
        $length = ord($message[1]) & 127;
        $mask = (ord($message[1]) & 128 ? 4 : 0);
        if ($length == 126) {
            return (strlen($message) < 4 ? false : 4 + $mask + unpack("n", substr($message, 2, 2))[1]);
        }
        if ($length == 127) {
            return (strlen($message) < 10 ? false : 10 + $mask + unpack("J", substr($message, 2, 8))[1]);
        }
        return 2 + $mask + $length;
    }

    /**
     * Déscelle le message provenant d'un client web
     *
     * @param string $message Message scellé
     * @return string Message déscellé
     */
    public static function unseal($message) {
        if (isset($message[1])) {
            $length = ord($message[1]) & 127;
            if ($length == 126) {
                $masks = substr($message, 4, 4);
                $data = substr($message, 8);
            } elseif ($length == 127) {
                $masks = substr($message, 10, 4);
                $data = substr($message, 14);
            } else {
                $masks = substr($message, 2, 4);
                $data = substr($message, 6);
            }
            $message = "";
            for ($i = 0; $i < strlen($data); ++$i) {
                $message .= $data[$i] ^ $masks[$i % 4];
            }
            return $message;
        }
        return false;
    }

    /**
     * Scelle un message a destination d'un client web
     * 
     * @param string $message Message a sceller
     * @return string Message scellé
     */
    public static function seal($message) {
        $b1 = 0x80 | (0x1 & 0x0f);
        $length = strlen($message);
        if ($length <= 125)
            $header = pack('CC', $b1, $length);
        elseif ($length > 125 && $length < 65536)
            $header = pack('CCn', $b1, 126, $length);
        elseif ($length >= 65536)
            $header = pack('CCJ', $b1, 127, $length);
        return $header . $message;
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
