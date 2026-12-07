<?php

/**
 * Cette classe permet de lancer un websocket (serveur)
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class websocket_server {

    /**
     * Délai (en secondes) laissé à un nouveau client pour finir sa poignée de main (TLS et HTTP Upgrade)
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
     * Réponse HTTP envoyée quand la poignée de main est refusée
     * @var string Réponse HTTP
     */
    const BAD_REQUEST = "HTTP/1.1 400 Bad Request\r\nConnection: close\r\nSec-WebSocket-Version: 13\r\nContent-Length: 0\r\n\r\n";

    /**
     * Socket du serveur
     * @var websocket_client|false Client « server » portant le flux d'écoute
     */
    public static $server_socket = false;

    /**
     * Dossier du certificat auto-signé généré (hors racine web)
     * @var string Dossier
     */
    public static $ssl_dir = __DIR__ . "/../ssl";

    /**
     * Dossier des certificats Let's Encrypt
     * @var string Dossier
     */
    public static $letsencrypt_dir = "/etc/letsencrypt/live";

    /**
     * Connexions en cours de poignée de main (TLS puis HTTP Upgrade)
     * @var array [id => ["client" => websocket_client, "deadline" => float, "tls" => boolean]]
     */
    private $_pending = [];

    /**
     * Clients dont le flux peut contenir des données déjà reçues (lecture limitée par tour)
     * @var websocket_client[] Clients à relire
     */
    private $_again = [];

    /**
     * Cette classe permet de lancer un websocket (serveur)
     * 
     * @param int $port Port du serveur (9000 par defaut)
     * @param int $host Host du serveur (0.0.0.0 par defaut)
     * @param boolean|null $ssl TLS (wss), null pour config::$_WS_ssl
     */
    public function __construct($port = 9000, $host = "0.0.0.0", $ssl = null) {
        $probe = @stream_socket_client("tcp://" . self::address($host, $port), $errno, $errstr, 1);
        if ($probe) {
            fclose($probe);
            cli::write("WS Server alredy online !\n");
        } else {
            $this->start($port, $host, ($ssl === null ? self::ssl_enabled() : (bool) $ssl));
        }
    }

    /**
     * Lance le serveur
     * 
     * @param int $port Port du serveur (9000 par defaut)
     * @param int $host Host du serveur (0.0.0.0 par defaut)
     * @param boolean $ssl TLS (wss)
     */
    private function start($port, $host, $ssl) {
        $options = ["socket" => ["so_reuseaddr" => true, "backlog" => 128]];
        if ($ssl) {
            $files = self::ssl_files(true);
            if ($files === false) {
                cli::write(date("Y-m-d H:i:s") . " -> WS Server : certificat SSL introuvable ou illisible !");
                return;
            }
            $options["ssl"] = [
                "local_cert" => $files["cert"],
                "local_pk" => $files["key"],
                "verify_peer" => false,
                "disable_compression" => true,
                "crypto_method" => STREAM_CRYPTO_METHOD_TLSv1_2_SERVER | STREAM_CRYPTO_METHOD_TLSv1_3_SERVER,
            ];
        }
        $listen = @stream_socket_server("tcp://" . self::address($host, $port), $errno, $errstr, STREAM_SERVER_BIND | STREAM_SERVER_LISTEN, stream_context_create($options));
        if (!$listen) {
            cli::write(date("Y-m-d H:i:s") . " -> WS Server : {$errstr}");
            return;
        }
        stream_set_blocking($listen, false);
        self::$server_socket = new websocket_client($listen);
        self::$server_socket->set_user("server");
        cli::write(date("Y-m-d H:i:s") . " -> WS Server online !" . ($ssl ? " (SSL)" : ""));
        while (true) {
            $read = websocket_client::get_sockets_list();
            foreach ($this->_pending as $p) {
                $read[] = $p["client"]->get_socket();
            }
            $read = array_filter($read, "is_resource");
            $null = null;
            $wait = (empty($this->_again) ? 200000 : 0);
            if (@stream_select($read, $null, $null, 0, $wait) === false) {
                usleep(10000);
                continue;
            }
            foreach ($read as $socket) {
                if ($socket === $listen) {
                    $this->accept($listen, $ssl);
                } elseif (isset($this->_pending[(int) $socket])) {
                    $this->step_handshake((int) $socket);
                } else {
                    $client = websocket_client::getClientFromSocket($socket);
                    if ($client !== false) {
                        $this->receive($client);
                    }
                }
            }
            foreach ($this->_again as $id => $client) {
                unset($this->_again[$id]);
                if (is_resource($client->get_socket()) and !in_array($client->get_socket(), $read, true)) {
                    $this->receive($client);
                }
            }
            $now = microtime(true);
            foreach ($this->_pending as $id => $p) {
                if ($now > $p["deadline"]) {
                    self::log($p["client"], "Handshake timeout.");
                    $this->drop_pending($id);
                }
            }
        }
    }

    /**
     * Accepte une connexion entrante, sans bloquer (la poignée de main se fait ensuite par étapes)
     * @param resource $listen Flux d'écoute
     * @param boolean $ssl TLS (wss)
     */
    private function accept($listen, $ssl) {
        $socket = @stream_socket_accept($listen, 0);
        if (!$socket) {
            return;
        }
        stream_set_blocking($socket, false);
        $client = new websocket_client($socket);
        unset(websocket_client::$clients[$client->get_id()]);
        $this->_pending[$client->get_id()] = ["client" => $client, "deadline" => microtime(true) + self::HANDSHAKE_TIMEOUT, "tls" => !$ssl];
        $this->step_handshake($client->get_id());
    }

    /**
     * Avance la poignée de main d'une connexion : TLS (si wss) puis requête HTTP Upgrade
     * @param int $id ID du client en attente
     */
    private function step_handshake($id) {
        $client = $this->_pending[$id]["client"];
        $socket = $client->get_socket();
        if (!$this->_pending[$id]["tls"]) {
            $done = @stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLSv1_2_SERVER | STREAM_CRYPTO_METHOD_TLSv1_3_SERVER);
            if ($done === 0) {
                return;
            }
            if ($done !== true) {
                self::log($client, "TLS handshake failed.");
                $this->drop_pending($id);
                return;
            }
            $this->_pending[$id]["tls"] = true;
        }
        $chunk = @fread($socket, 16384);
        if (($chunk === false or $chunk === "") and (!is_resource($socket) or feof($socket))) {
            $this->drop_pending($id);
            return;
        }
        $client->append_buffer((string) $chunk);
        $request = $client->get_buffer();
        if (strlen($request) >= 4 and !str_starts_with($request, "GET ")) {
            $this->refuse($id);
            return;
        }
        if (!str_contains($request, "\r\n\r\n")) {
            if (strlen($request) > 16384) {
                $this->refuse($id);
            }
            return;
        }
        list($head, $rest) = explode("\r\n\r\n", $request, 2);
        $client->set_buffer("");
        unset($this->_pending[$id]);
        if ($this->handshake($client, $head)) {
            websocket_client::$clients[$id] = $client;
            self::log($client, "Connected.");
            $this->_again[$id] = $client;
            if ($rest !== "") {
                $client->append_buffer($rest);
                $this->read_frames($client);
            }
        } else {
            self::log($client, "Handshake refused.");
            $client->close();
        }
    }

    /**
     * Refuse une connexion en attente (réponse 400) et la ferme
     * @param int $id ID du client en attente
     */
    private function refuse($id) {
        $client = $this->_pending[$id]["client"];
        unset($this->_pending[$id]);
        websocket_client::send_raw($client, self::BAD_REQUEST);
        self::log($client, "Handshake refused.");
        $client->close();
    }

    /**
     * Ferme une connexion en attente sans réponse
     * @param int $id ID du client en attente
     */
    private function drop_pending($id) {
        $client = $this->_pending[$id]["client"];
        unset($this->_pending[$id]);
        $client->close();
    }

    /**
     * Lit les données disponibles d'un client ouvert (limité à 1 Mo par tour pour rester équitable)
     * @param websocket_client $client Le client
     */
    private function receive($client) {
        $socket = $client->get_socket();
        $total = 0;
        while (is_resource($socket) and $total < 1024 ** 2) {
            $data = @fread($socket, 256 * 1024);
            if ($data === false or $data === "") {
                if (!is_resource($socket) or feof($socket)) {
                    self::log($client, "Disconnected.");
                    $client->close();
                    return;
                }
                break;
            }
            $total += strlen($data);
            $client->append_buffer($data);
        }
        if ($total >= 1024 ** 2) {
            $this->_again[$client->get_id()] = $client;
        }
        $this->read_frames($client);
    }

    /**
     * Valide la requête HTTP Upgrade (RFC 6455) et répond 101, ou 400
     * 
     * @param websocket_client $client Le client
     * @param string $request En-têtes de la requête (sans la ligne vide finale)
     * @return boolean true si la poignée de main est valide (réponse 101 envoyée), sinon false (réponse 400 envoyée)
     */
    private function handshake($client, $request) {
        $headers = [];
        foreach (explode("\r\n", $request) as $line) {
            if (str_contains($line, ":")) {
                list($name, $value) = explode(":", $line, 2);
                $headers[strtolower(trim($name))] = trim($value);
            }
        }
        $key = (isset($headers["sec-websocket-key"]) ? $headers["sec-websocket-key"] : "");
        if (str_starts_with($request, "GET ") and isset($headers["upgrade"]) and strtolower($headers["upgrade"]) === "websocket" and isset($headers["connection"]) and str_contains(strtolower($headers["connection"]), "upgrade") and isset($headers["sec-websocket-version"]) and $headers["sec-websocket-version"] === "13" and preg_match("#^[A-Za-z0-9+/]{22}==$#", $key)) {
            $client->set_isBrowser($this->browser_hint($headers));
            return websocket_client::send_raw($client, "HTTP/1.1 101 Switching Protocols\r\n" .
                            "Upgrade: websocket\r\n" .
                            "Connection: Upgrade\r\n" .
                            "Sec-WebSocket-Accept: " . base64_encode(sha1($key . self::GUID, true)) .
                            "\r\n\r\n");
        }
        websocket_client::send_raw($client, self::BAD_REQUEST);
        return false;
    }

    /**
     * Formate une adresse host:port (crochets pour IPv6)
     * @param string $host Host
     * @param int $port Port
     * @return string Adresse
     */
    private static function address($host, $port) {
        return (str_contains($host, ":") ? "[{$host}]" : $host) . ":" . (int) $port;
    }

    /**
     * Lit une propriété de la config du projet (null si absente)
     * @param string $name Nom de la propriété
     * @return mixed Valeur
     */
    private static function config($name) {
        return ((class_exists("config") and property_exists("config", $name)) ? config::$$name : null);
    }

    /**
     * Indique si le websocket du projet est en SSL/TLS (config::$_WS_ssl)
     * @return boolean true si wss
     */
    public static function ssl_enabled() {
        return !empty(self::config("_WS_ssl"));
    }

    /**
     * Retourne l'URL du websocket du projet pour le JS (wss:// si config::$_WS_ssl, sinon ws://)
     * @param string|null $host Host (null : host de la requête HTTP, sinon config::$_WS_host, sinon localhost)
     * @return string URL, exemple : wss://exemple.fr:9000/
     */
    public static function url($host = null) {
        if (empty($host) and !empty($_SERVER["HTTP_HOST"])) {
            $host = preg_replace("#:\d+$#", "", $_SERVER["HTTP_HOST"]);
        }
        if (empty($host)) {
            $host = (string) self::config("_WS_host");
        }
        if (empty($host) or in_array($host, ["0.0.0.0", "::"], true)) {
            $host = "localhost";
        }
        $port = (int) (self::config("_WS_port") ?? 9000);
        return (self::ssl_enabled() ? "wss" : "ws") . "://" . self::address(trim($host, "[]"), $port ?: 9000) . "/";
    }

    /**
     * Cherche le certificat du serveur : config::$_WS_ssl_cert / $_WS_ssl_key, puis Let's Encrypt, puis certificat auto-signé (généré si demandé)
     * @param boolean $generate Générer le certificat auto-signé s'il n'existe pas
     * @return array|false ["cert" => chemin, "key" => chemin, "self_signed" => boolean] ou false
     */
    public static function ssl_files($generate = false) {
        $cert = self::config("_WS_ssl_cert");
        $key = self::config("_WS_ssl_key");
        if (!empty($cert) and !empty($key)) {
            return (is_readable($cert) and is_readable($key) ? ["cert" => $cert, "key" => $key, "self_signed" => self::is_self_signed($cert)] : false);
        }
        $le = self::letsencrypt();
        if ($le !== false) {
            return $le;
        }
        $cert = self::$ssl_dir . "/websocket.crt";
        $key = self::$ssl_dir . "/websocket.key";
        if (!is_readable($cert) and $generate) {
            self::ssl_generate(self::$ssl_dir);
        }
        if (is_readable($cert) and ($generate ? is_readable($key) : true)) {
            return ["cert" => $cert, "key" => $key, "self_signed" => true];
        }
        return false;
    }

    /**
     * Cherche un certificat Let's Encrypt lisible, de préférence pour le host du projet ou de la machine
     * @return array|false ["cert" => chemin, "key" => chemin, "self_signed" => false] ou false
     */
    private static function letsencrypt() {
        $dirs = glob(self::$letsencrypt_dir . "/*", GLOB_ONLYDIR) ?: [];
        $prefer = [(string) self::config("_WS_host"), (string) gethostname()];
        usort($dirs, function ($a, $b) use ($prefer) {
            return (int) in_array(basename($b), $prefer, true) - (int) in_array(basename($a), $prefer, true);
        });
        foreach ($dirs as $dir) {
            if (is_readable("{$dir}/fullchain.pem") and is_readable("{$dir}/privkey.pem")) {
                return ["cert" => "{$dir}/fullchain.pem", "key" => "{$dir}/privkey.pem", "self_signed" => false];
            }
        }
        return false;
    }

    /**
     * Indique si un certificat est auto-signé (émetteur = sujet)
     * @param string $cert Chemin du certificat
     * @return boolean true si auto-signé
     */
    public static function is_self_signed($cert) {
        $x509 = @openssl_x509_parse((string) @file_get_contents($cert));
        return (is_array($x509) and $x509["issuer"] == $x509["subject"]);
    }

    /**
     * Génère un certificat auto-signé (10 ans, localhost, 127.0.0.1, ::1 et nom de la machine) dans un dossier protégé.
     * La clé privée est en 0600, le dossier contient un .htaccess « Deny from all ».
     * @param string $dir Dossier de destination
     * @return boolean true si le certificat est généré
     */
    public static function ssl_generate($dir) {
        if (!is_dir($dir) and !@mkdir($dir, 0755, true)) {
            return false;
        }
        @file_put_contents("{$dir}/.htaccess", "Deny from all\n");
        $name = preg_replace("#[^A-Za-z0-9.-]#", "", (string) gethostname()) ?: "localhost";
        $cnf = tempnam(sys_get_temp_dir(), "dwfws");
        file_put_contents($cnf, "[req]\ndistinguished_name = dn\n[dn]\n[v3]\nsubjectAltName = DNS:localhost,DNS:{$name},IP:127.0.0.1,IP:::1\nbasicConstraints = CA:FALSE\nkeyUsage = digitalSignature, keyEncipherment\nextendedKeyUsage = serverAuth\n");
        $conf = ["config" => $cnf, "digest_alg" => "sha256", "x509_extensions" => "v3", "private_key_type" => OPENSSL_KEYTYPE_RSA, "private_key_bits" => 2048];
        $pkey = openssl_pkey_new($conf);
        $csr = ($pkey ? openssl_csr_new(["commonName" => $name], $pkey, $conf) : false);
        $x509 = ($csr ? openssl_csr_sign($csr, null, $pkey, 3650, $conf, random_int(1, PHP_INT_MAX)) : false);
        $exported = ($x509 and openssl_x509_export($x509, $cert_pem) and openssl_pkey_export($pkey, $key_pem, null, $conf));
        @unlink($cnf);
        if (!$exported) {
            return false;
        }
        $umask = umask(0077);
        $ok = (file_put_contents("{$dir}/websocket.key.tmp", $key_pem) !== false and rename("{$dir}/websocket.key.tmp", "{$dir}/websocket.key"));
        umask($umask);
        @chmod("{$dir}/websocket.key", 0600);
        $ok = ($ok and file_put_contents("{$dir}/websocket.crt.tmp", $cert_pem) !== false and rename("{$dir}/websocket.crt.tmp", "{$dir}/websocket.crt"));
        @chmod("{$dir}/websocket.crt", 0644);
        return $ok;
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
        while (is_resource($client->get_socket()) and strlen($buffer = $client->get_buffer()) >= 2) {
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
