<?php

/**
 * Cette classe permet de créer, vérifier et exécuter des paiements via l'API REST de PayPal (Orders v2, appels cURL directs)
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class paypal {

    /**
     * clientId de l'application PayPal
     * @var string clientId de l'application PayPal
     */
    private $_client_id;

    /**
     * clientSecret de l'application PayPal
     * @var string clientSecret de l'application PayPal
     */
    private $_client_secret;

    /**
     * URL de l'API (sandbox ou production)
     * @var string URL de l'API
     */
    private $_api;

    /**
     * Jeton OAuth courant
     * @var string|null Jeton OAuth courant
     */
    private $_token = null;

    /**
     * Devise utilisée ("EUR" par defaut)
     * @var string Devise utilisée ("EUR" par defaut)
     */
    private $_currency;

    /**
     * Méthode de paiement utilisée ("paypal" par defaut)
     * @var string Méthode de paiement utilisée ("paypal" par defaut)
     */
    private $_payment_method;

    /**
     * Cette classe permet de créer, verifier et exécuter des paiements via l'API REST de PayPal
     *
     * @param string $clientId clientId renseigné dans l'application de l'API REST de PayPal
     * @param string $clientSecret clientSecret renseigné dans l'application de l'API REST de PayPal
     * @param string $currency Devise utilisée ("EUR" par defaut)
     * @param string $payment_method Méthode de paiement utilisée ("paypal" par defaut)
     * @param boolean $sandbox true pour la sandbox (par défaut), false pour la production
     */
    public function __construct($clientId, $clientSecret, $currency = "EUR", $payment_method = "paypal", $sandbox = true) {
        $this->_client_id = (string) $clientId;
        $this->_client_secret = (string) $clientSecret;
        $this->_api = ($sandbox ? "https://api-m.sandbox.paypal.com" : "https://api-m.paypal.com");
        $this->_currency = $currency;
        $this->_payment_method = $payment_method;
    }

    /**
     * Créé un paiement
     * @param array $item_list Liste des articles vendus sous la forme :
     *     [
     *         ["Name"=>"article1", "Price"=>"10.50", "Quantity"=>"1"],
     *         ["Name"=>"article2","Price"=>"1.99","Quantity"=>"5"]
     *     ]
     *     ATTENTION : Les majuscules aux noms des clés sont importantes !
     * @param int|float $vat Taux de TVA (exemple : 20 pour 20% de TVA)
     * @param string $description Description de la transaction
     * @param string $returnurl Url de retour lors du succès de la création de paiement
     * @param string $cancelurl Url de retour en cas d'annulation ou d'erreur du paiement
     * @param int|float $shipping frais de livraison (0 par defaut)
     * @param string $custom Champ libre pour stocker des données liés au paiement (json utilisable)
     * @param string $intent Type de transaction ("sale" par défaut = capture directe, sinon autorisation)
     * @return string|boolean Retourne le lien de paiement pour l'utilisateur ou false en cas d'erreur.
     */
    public function create_payment($item_list, $vat, $description, $returnurl, $cancelurl, $shipping = 0, $custom = "", $intent = "sale") {
        $amt = 0;
        foreach ($item_list as $item) {
            $amt += ((float) $item["Price"] * (float) $item["Quantity"]);
        }
        $amt = round($amt, 2);
        $amt_vat = round((float) math::pourcentage($amt, $vat), 2);
        $total = $amt + $amt_vat + (float) $shipping;
        $body = [
            "intent" => strtoupper($intent) === "SALE" ? "CAPTURE" : "AUTHORIZE",
            "application_context" => [
                "return_url" => $returnurl,
                "cancel_url" => $cancelurl,
            ],
            "purchase_units" => [
                [
                    "description" => $description,
                    "custom_id" => $custom,
                    "amount" => [
                        "currency_code" => $this->_currency,
                        "value" => self::money($total),
                        "breakdown" => [
                            "item_total" => ["currency_code" => $this->_currency, "value" => self::money($amt)],
                            "shipping" => ["currency_code" => $this->_currency, "value" => self::money($shipping)],
                            "tax_total" => ["currency_code" => $this->_currency, "value" => self::money($amt_vat)],
                        ]
                    ],
                    "items" => $this->itemlist_from_array($item_list),
                ]
            ]
        ];
        $order = $this->request("POST", "/v2/checkout/orders", $body, [200, 201]);
        if ($order === false or empty($order->links)) {
            return false;
        }
        foreach ($order->links as $link) {
            if (isset($link->rel, $link->href) and in_array($link->rel, ["approve", "payer-action"], true)) {
                return $link->href;
            }
        }
        return false;
    }

    /**
     * Retourne le paiement retourné par PayPal
     * @param string $paymentId $_GET["token"]
     * @return object|false Paiement (commande Orders v2) ou false en cas d'erreur
     */
    public function get_payment($paymentId) {
        if (!self::valid_id($paymentId)) {
            return false;
        }
        return $this->request("GET", "/v2/checkout/orders/" . rawurlencode($paymentId), null, [200]);
    }

    /**
     * Execute un paiement approuvé, après contrôle du montant attendu
     * @param object $payment le paiement retourné par get_payment()
     * @param int|float|null $total Montant total attendu (contrôlé avec la devise si renseigné)
     * @return boolean false en cas d'erreur ( true = OK )
     */
    public function execute_payment($payment, $total = null) {
        if (!is_object($payment) or !isset($payment->id) or !self::valid_id($payment->id)) {
            return false;
        }
        if (!isset($payment->status) or $payment->status !== "APPROVED") {
            return false;
        }
        if ($total !== null) {
            $amount = $payment->purchase_units[0]->amount ?? null;
            if (!isset($amount->value, $amount->currency_code) or $amount->currency_code !== $this->_currency or self::money($amount->value) !== self::money($total)) {
                error_log("PayPal: montant ou devise inattendu");
                return false;
            }
        }
        $action = (isset($payment->intent) and $payment->intent === "AUTHORIZE") ? "authorize" : "capture";
        $result = $this->request("POST", "/v2/checkout/orders/" . rawurlencode($payment->id) . "/" . $action, new stdClass(), [200, 201]);
        return ($result !== false and isset($result->status) and $result->status === "COMPLETED");
    }

    /**
     * Vérifie la signature d'un webhook PayPal auprès de l'API
     * @param array $headers En-têtes de la requête (getallheaders())
     * @param string $body Corps brut de la requête (php://input)
     * @param string $webhook_id Identifiant du webhook défini chez PayPal
     * @return object|false Événement vérifié ou false
     */
    public function verify_webhook($headers, $body, $webhook_id) {
        $h = array_change_key_case((array) $headers, CASE_LOWER);
        $event = json_decode((string) $body);
        $fields = ["paypal-auth-algo", "paypal-cert-url", "paypal-transmission-id", "paypal-transmission-sig", "paypal-transmission-time"];
        foreach ($fields as $f) {
            if (empty($h[$f])) {
                return false;
            }
        }
        if (!is_object($event) or empty($webhook_id)) {
            return false;
        }
        $result = $this->request("POST", "/v1/notifications/verify-webhook-signature", [
            "auth_algo" => $h["paypal-auth-algo"],
            "cert_url" => $h["paypal-cert-url"],
            "transmission_id" => $h["paypal-transmission-id"],
            "transmission_sig" => $h["paypal-transmission-sig"],
            "transmission_time" => $h["paypal-transmission-time"],
            "webhook_id" => (string) $webhook_id,
            "webhook_event" => $event,
        ], [200]);
        return ($result !== false and isset($result->verification_status) and $result->verification_status === "SUCCESS") ? $event : false;
    }

    /**
     * Convertit une liste d'articles "array" en array pour purchase_units items
     * @param array $item_list Liste d'articles
     * @return array Array of items
     */
    private function itemlist_from_array($item_list) {
        $items = [];
        foreach ($item_list as $item) {
            $items[] = [
                "name" => (string) $item["Name"],
                "quantity" => (string) (int) $item["Quantity"],
                "unit_amount" => [
                    "currency_code" => $this->_currency,
                    "value" => self::money($item["Price"])
                ]
            ];
        }
        return $items;
    }

    /**
     * Formate un montant pour l'API (2 décimales, point, sans séparateur de milliers)
     * @param int|float|string $v Montant
     * @return string Montant formaté
     */
    private static function money($v) {
        return number_format((float) $v, 2, ".", "");
    }

    /**
     * Vérifie le format d'un identifiant de commande PayPal
     * @param mixed $id Identifiant
     * @return boolean true si valide
     */
    private static function valid_id($id) {
        return (is_string($id) and preg_match('/^[A-Z0-9]{5,40}$/', $id) === 1);
    }

    /**
     * Retourne un jeton OAuth (client credentials)
     * @return string|false Jeton ou false
     */
    private function token() {
        if (!empty($this->_token)) {
            return $this->_token;
        }
        $res = $this->curl($this->_api . "/v1/oauth2/token", "POST", "grant_type=client_credentials", ["Content-Type: application/x-www-form-urlencoded"], $this->_client_id . ":" . $this->_client_secret);
        if ($res === false or $res["code"] !== 200) {
            return false;
        }
        $json = json_decode($res["body"]);
        if (!is_object($json) or empty($json->access_token)) {
            return false;
        }
        return $this->_token = $json->access_token;
    }

    /**
     * Requête JSON authentifiée vers l'API PayPal
     * @param string $method GET ou POST
     * @param string $path Chemin de l'API
     * @param mixed $body Corps à encoder en JSON (null si aucun)
     * @param array $ok Codes HTTP acceptés
     * @return object|false Réponse décodée ou false
     */
    private function request($method, $path, $body, $ok) {
        $token = $this->token();
        if ($token === false) {
            return false;
        }
        $res = $this->curl($this->_api . $path, $method, ($body === null ? null : json_encode($body)), [
            "Content-Type: application/json",
            "Authorization: Bearer " . $token,
        ]);
        if ($res === false or !in_array($res["code"], $ok, true)) {
            error_log("PayPal: erreur HTTP " . ($res === false ? "cURL" : $res["code"]) . " sur " . $path);
            return false;
        }
        $json = json_decode($res["body"]);
        return is_object($json) ? $json : false;
    }

    /**
     * Appel cURL (délais, TLS vérifié)
     * @param string $url URL
     * @param string $method GET ou POST
     * @param string|null $data Corps
     * @param array $headers En-têtes
     * @param string|null $userpwd Authentification basique
     * @return array|false ["code" => int, "body" => string] ou false
     */
    private function curl($url, $method, $data, $headers, $userpwd = null) {
        $ch = curl_init($url);
        $opt = [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => array_merge(["Accept: application/json"], $headers),
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_TIMEOUT => 30,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_SSL_VERIFYHOST => 2,
            CURLOPT_USERAGENT => "DWF-paypal/1.0",
        ];
        if ($method === "POST") {
            $opt[CURLOPT_POST] = true;
            $opt[CURLOPT_POSTFIELDS] = (string) $data;
        }
        if ($userpwd !== null) {
            $opt[CURLOPT_USERPWD] = $userpwd;
        }
        curl_setopt_array($ch, $opt);
        $body = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        if (\PHP_VERSION_ID < 80500) {
            curl_close($ch);
        }
        unset($ch);
        return ($body === false) ? false : ["code" => $code, "body" => $body];
    }

}
