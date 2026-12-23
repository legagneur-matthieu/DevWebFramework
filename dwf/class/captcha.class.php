<?php

/**
 * Cette classe génére un captcha,
 * Utilise la classe espeak pour l'accessibilité,
 * requère donc espeak installé sur le serveur
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class captcha {

    /**
     * Permet de vérifier que la librairie Captcha a bien été appelée qu'une fois.
     * @var boolean Permet de vérifier que la librairie Captcha a bien été appelée qu'une fois.
     */
    private static $_called = false;

    /**
     * Instance de Captcha
     * @var \Gregwar\Captcha\CaptchaBuilder Instance de Captcha
     */
    private $_captcha;

    /**
     * Cette classe génére un captcha,
     * Utilise la classe espeak pour l'accessibilité,
     * requère donc espeak installé sur le serveur
     */
    public function __construct() {
        if (!self::$_called) {
            spl_autoload_register(function ($class) {
                $prefix = "Gregwar\\Captcha\\";
                if (str_starts_with($class, $prefix)) {
                    $file = __DIR__ . "/Gregwar/Captcha/" . str_replace("\\", "/", substr($class, strlen($prefix))) . ".php";
                    if (is_file($file)) {
                        include_once $file;
                    }
                }
            });
            export_dwf::add_files([realpath(__DIR__ . "/Gregwar")]);
            self::$_called = true;
        }
        $this->_captcha = new \Gregwar\Captcha\CaptchaBuilder();
    }

    /**
     * Retourne les données du captcha
     * @return array données du captcha
     */
    public function get() {
        $audio = "";
        foreach (str_split($this->_captcha->getPhrase()) as $leter) {
            if (ord($leter) <= 57) {
                $audio .= "$leter ... ";
            } elseif (ord($leter) <= 90) {
                if ($leter == "Y") {
                    $leter = "I Grec";
                }
                $audio .= "$leter majuscule. ";
            } else {
                if ($leter == "y") {
                    $leter = "I Grec";
                }
                $audio .= ucwords($leter) . " minuscule. ";
            }
        }
        return [
            "phrase" => $this->_captcha->getPhrase(),
            "hash" => (sha1($this->_captcha->getPhrase())),
            "img" => ($this->_captcha->build()->inline()),
            "audio" => MSEdgeTTS_JS::TTS($audio)
        ];
    }

    /**
     * Verifie si le hash et la phrase corespondent (sha1)
     * @param string $hash Hash du captcha
     * @param string $phrase Phrase du captcha
     * @return boolean Conrespondence entre le hash et la phrase (True/False)
     */
    public static function check($hash, $phrase) {
        return $hash == sha1($phrase);
    }
}
