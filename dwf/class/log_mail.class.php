<?php

/**
 * Cette classe permet de vous envoyer automatiquement un mail en cas de comportement anormal de votre application
 * 
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com> 
 */
class log_mail {

    /**
     * Instance de mail
     * 
     * @var mail Instance de mail 
     */
    private $_mail;

    /**
     * IP du client
     * 
     * @var string IP du client
     */
    private $_ip_client;

    /**
     * Sujet de l'email
     * 
     * @var string Sujet de l'email
     */
    private $_subject;

    /**
     * Email d'envoi
     * 
     * @var string Email d'envoi
     */
    private $_from;

    /**
     * Email de réception
     * 
     * @var string Email de réception
     */
    private $_to;

    /**
     * Contenu de l'email
     * 
     * @var string Comptenu de l'email
     */
    private $_msg;

    /**
     * Cette classe permet de vous envoyer automatiquement un mail en cas de comportement anormal de votre application
     * 
     * @param string $from email d'envoi
     * @param string $to email de réception
     */
    public function __construct($from, $to) {
        $this->_mail = new mail();
        $this->_from = $from;
        $this->_to = $to;
        $this->_msg = "";
        $this->_subject = "Log DWF " . date("Y-m-d H:i:s");
        $this->_ip_client = (isset($_SERVER["REMOTE_ADDR"]) ? $_SERVER["REMOTE_ADDR"] : "CLI");
    }

    /**
     * Fonction d'écriture du log
     * 
     * @param string $type type de message / niveau de gravité du message
     * @param string $message message à écrire dans le log
     */
    private function write_log($type, $message) {
        $msg = date("Y/m/d H:i:s") . " " . $type . " ( " . $this->_ip_client . " ) " . $message . "\n";
        $this->_msg .= $msg . " <br />";
    }

    /**
     * Écrit un message de type "info" dans le log
     * 
     * @param string $message message à écrire dans le log
     */
    public function info($message) {
        $this->write_log('[Info]', $message);
    }

    /**
     * Écrit un message de type "warning" dans le log
     * 
     * @param string $message message à écrire dans le log
     */
    public function warning($message) {
        $this->write_log('[Warning]', $message);
    }

    /**
     * Écrit un message de type "sévère" dans le log
     * 
     * @param string $message message à écrire dans le log
     */
    public function severe($message) {
        $this->write_log('[Severe]', $message);
    }

    /**
     * Destructeur : envoie le mail s'il n'est pas vide (un échec d'envoi est écrit dans error_log)
     */
    public function __destruct() {
        if (!empty($this->_msg)) {
            try {
                $this->_mail->send($this->_from, "log_mail", $this->_to, $this->_subject, $this->_msg);
            } catch (Throwable $e) {
                error_log("log_mail : envoi impossible (" . $e->getMessage() . ")");
            }
        }
    }

}
