<?php

/**
 * Cette classe permet de mettre en place un système de paiement par Stripe
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class stripe {

    /**
     * Stripe
     * @var \Stripe\StripeClient Stripe
     */
    private $_stripe;

    /**
     * Devise
     * @var string Devise
     */
    private $_currency;

    /**
     * Cette classe permet de metre en place un système de payement par stripe
     * @param string $secret_key Clé API
     * @param string $currency Devise ("EUR" par defaut)
     */
    public function __construct($secret_key, $currency = "EUR") {
        require_once __DIR__ . '/stripe/init.php';
        $this->_currency = strtolower($currency);
        $this->_stripe = new \Stripe\StripeClient($secret_key);
    }

    /**
     * Crée une session Stripe Checkout
     * @param array $item_list Liste d'articles (prix HT) au format :
     *    [
     *      ["Name"=>"Produit", "Price"=>10.50, "Quantity"=>1]
     *    ]
     * @param string $success_url URL de retour après paiement réussi
     * @param string $cancel_url URL de retour si paiement annulé
     * @param float $vat Taux de TVA (ex: 20 pour 20%)
     * @param float $shipping Frais de port HT (optionnel, la TVA est appliquée comme pour les articles)
     * @return string|false URL de redirection Stripe ou false si erreur
     */
    public function create_checkout_session($item_list, $success_url, $cancel_url, $vat = 0, $shipping = 0.0) {
        try {
            $line_items = [];
            foreach ($item_list as $item) {
                $price_ht = floatval($item["Price"]);
                $price_ttc = $price_ht * (1 + $vat / 100);
                $line_items[] = [
                    'price_data' => [
                        'currency' => $this->_currency,
                        'product_data' => ['name' => $item["Name"]],
                        'unit_amount' => intval(round($price_ttc * 100)),
                    ],
                    'quantity' => intval($item["Quantity"]),
                ];
            }

            if ($shipping > 0) {
                $line_items[] = [
                    'price_data' => [
                        'currency' => $this->_currency,
                        'product_data' => ['name' => 'Frais de livraison'],
                        'unit_amount' => intval(round($shipping * (1 + $vat / 100) * 100)),
                    ],
                    'quantity' => 1,
                ];
            }

            $session = $this->_stripe->checkout->sessions->create([
                'line_items' => $line_items,
                'mode' => 'payment',
                'success_url' => $success_url . (str_contains($success_url, '?') ? '&' : '?') . 'stripe_id={CHECKOUT_SESSION_ID}',
                'cancel_url' => $cancel_url,
                'automatic_payment_methods' => ['enabled' => true],
            ]);

            return $session->url;
        } catch (Exception $e) {
            error_log("Stripe Error: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Récupère les infos d'une session Checkout
     * @param string $stripe_id ID Stripe retourné en GET (success)
     * @param float $total Montant total du payement pour verrification
     * @return \Stripe\Checkout\Session|null Instance de Stripe Session
     */
    public function get_session($stripe_id, $total) {
        try {
            if ($session = $this->_stripe->checkout->sessions->retrieve($stripe_id, [])) {

                if ($session->payment_status !== 'paid') {
                    error_log("Stripe Error: Not paid !");
                    return false;
                }
                if ((int) ($session->amount_total) !== intval(round($total * 100))) {
                    error_log("Stripe Error: Bad amount !");
                    return false;
                }
                return $session;
            }
            return false;
        } catch (Exception $e) {
            error_log("Stripe Error: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Vérifie la signature d'un webhook Stripe et retourne l'événement
     * @param string $payload Corps brut de la requête (file_get_contents("php://input"))
     * @param string $sig_header En-tête Stripe-Signature
     * @param string $secret Secret du webhook (whsec_...)
     * @return \Stripe\Event|false Événement vérifié ou false
     */
    public static function verify_webhook($payload, $sig_header, $secret) {
        require_once __DIR__ . '/stripe/init.php';
        try {
            return \Stripe\Webhook::constructEvent((string) $payload, (string) $sig_header, (string) $secret);
        } catch (Exception $e) {
            error_log("Stripe Webhook Error: " . $e->getMessage());
            return false;
        }
    }
}
