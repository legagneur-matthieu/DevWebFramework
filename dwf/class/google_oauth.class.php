<?php

/**
 * Cette classe permet de gérer une authentification via Google (OAuth 2, avec state anti-CSRF)
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class google_oauth {

    /**
     * Client Google
     * @var Google\Client Instance de Google Client
     */
    private $_gclient;

    /**
     * Permet de vérifier que le SDK Google a bien été appelé qu'une fois.
     * @var boolean Permet de vérifier que le SDK Google a bien été appelé qu'une fois.
     */
    private static $_called = false;

    /**
     * Cette classe permet de gérer une authentification via Google
     * 
     * @param string $clientId Client ID
     * @param string $clientSecret Client Secret
     * @param string $redirectUri Url de redirection après authentification
     * @param boolean $accessTypeOnline Access Online (true) ou Offline (false) (false par defaut)
     */
    public function __construct(
            $clientId,
            $clientSecret,
            $redirectUri,
            $accessTypeOnline = false
    ) {
        if (!self::$_called) {
            require_once __DIR__ . '/Oauth_Google/vendor/autoload.php';
            export_dwf::add_files([realpath(__DIR__ . "/Oauth_Google")]);
            self::$_called = true;
        }
        $this->_gclient = new Google\Client();
        $this->_gclient->setClientId($clientId);
        $this->_gclient->setClientSecret($clientSecret);
        $this->_gclient->setRedirectUri($redirectUri);
        if ($accessTypeOnline) {
            $this->_gclient->setAccessType('online');
        } else {
            $this->_gclient->setAccessType('offline');
        }
        $this->_gclient->setIncludeGrantedScopes(true);
        $this->_gclient->addScope(Google\Service\Oauth2::OPENID);
        if (!empty(session::get_val("Google_AccessToken"))) {
            $this->_gclient->setAccessToken(session::get_val("Google_AccessToken"));
        }
    }

    /**
     * Renseigne les autorisations a demander (un tableau des scopes)
     * @param array $scopes Autorisations a demander (un tableau des scopes)
     */
    public function addscopes($scopes = []) {
        foreach ($scopes as $scope) {
            $this->_gclient->addScope($scope);
        }
    }

    /**
     * Definis les Scopes et retourne l'url pour le bouton de connexion
     * @return string L'url pour le bouton de connexion
     */
    public function getLoginUrl() {
        $state = bin2hex(random_bytes(16));
        session::set_val("Google_OAuth_state", $state);
        $this->_gclient->setState($state);
        return $this->_gclient->createAuthUrl();
    }

    /**
     * Retourne le token d'accès ( stocké dans session::get_val("Google_AccessToken") ) ou false
     * @return boolean|string Token d'accès ou false
     */
    public function getAccessToken_session() {
        try {
            if (isset($_GET["code"]) and is_string($_GET["code"]) and empty(session::get_val("Google_AccessToken"))) {
                $state = session::get_val("Google_OAuth_state");
                session::set_val("Google_OAuth_state", false);
                if (empty($state) or !isset($_GET["state"]) or !is_string($_GET["state"]) or !hash_equals($state, $_GET["state"])) {
                    return false;
                }
                $token = $this->_gclient->fetchAccessTokenWithAuthCode($_GET["code"]);
                if (!is_array($token) or isset($token["error"]) or empty($token["access_token"])) {
                    return false;
                }
                session::set_val("Google_AccessToken", $token);
            }
            return session::get_val("Google_AccessToken");
        } catch (Exception $e) {
            dwf_exception::print_exception($e);
            return false;
        }
    }

    /**
     * Retourne l'access token, plus d'info dans session::get_val("Google_AccessToken");
     * @return string Access Token
     */
    public function get_access_token() {
        $token = session::get_val("Google_AccessToken");
        return ((is_array($token) and !empty($token["access_token"])) ? $token["access_token"] : "");
    }

    /**
     * Retourne la fiche OpenId (userInfo) de l'utilisateur
     * @return array|false UserInfo ou false en cas d'erreur
     */
    public function get_OpenId() {
        $token = $this->get_access_token();
        if (empty($token)) {
            return false;
        }
        $ch = curl_init("https://openidconnect.googleapis.com/v1/userinfo");
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => ["Authorization: Bearer " . $token],
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_SSL_VERIFYHOST => 2,
        ]);
        $raw = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        if (\PHP_VERSION_ID < 80500) {
            curl_close($ch);
        }
        unset($ch);
        $data = ($raw === false or $code !== 200) ? null : json_decode($raw, true);
        return is_array($data) ? $data : false;
    }

    /**
     * Retourne le client Google pour exploiter les scopes
     * @return Google\Client Client Google
     */
    public function get_google_client() {
        return $this->_gclient;
    }

}
