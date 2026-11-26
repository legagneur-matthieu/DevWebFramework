<?php

/**
 * printer_csv
 *
 * @author LEGAGNEUR Matthieu <legagneur.matthieu@gmail.com>
 */
class printer_csv {

    public function __construct($content, $filename) {
        header("Content-Disposition: attachment; filename=\"" . preg_replace('/[^\w.-]/', "_", (string) $filename) . "\"");
        header("Content-type:text/csv; charset=UTF-8");
        $csv = "";
        foreach ($content as $row) {
            $cells = [];
            foreach ($row as $cell) {
                $cell = str_replace(["\r\n", "\r"], "\n", (string) $cell);
                if (!empty($cell) and in_array($cell[0], ["=", "+", "-", "@"], true) and !preg_match('/^[+\-]?\d+([.,]\d+)?$/', $cell)) {
                    $cell = "'" . $cell;
                }
                $cells[] = str_replace("\"", "\"\"", $cell);
            }
            $csv .= "\"" . implode("\";\"", $cells) . "\"" . PHP_EOL;
        }
        echo $csv;
    }

}
