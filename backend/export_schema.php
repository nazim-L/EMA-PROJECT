<?php

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

// Selected core tables of the application
$tables = [
    'roles',
    'users', 
    'user_scopes',
    'zones', 
    'unites', 
    'centres', 
    'centres_sr', 
    'u2_couts_frais_sr',
    'u2_energie_sr'
];

$output = "Chapitre : Implémentation de la Base de Données (Scripts SQL DDL)\n";
$output .= "=========================================================\n\n";

foreach ($tables as $table) {
    try {
        $result = DB::select("SHOW CREATE TABLE $table");
        $create = $result[0]->{'Create Table'};

        // Optional: you can strip AUTO_INCREMENT values to make it cleaner
        $create = preg_replace('/AUTO_INCREMENT=\d+\s*/', '', $create);
        
        $output .= "Table : $table\n\n";
        $output .= "Script SQL de création :\n";
        $output .= "---------------------------------------------------------\n";
        $output .= $create . ";\n";
        $output .= "---------------------------------------------------------\n\n\n";
    } catch (\Exception $e) {
        // Skip if table doesn't exist
        continue;
    }
}

file_put_contents('C:\laragon\www\ProjetFinal\EMA\Scripts_SQL_Creation_BDD.txt', $output);
echo "Terminé avec succès. Fichier Scripts_SQL_Creation_BDD.txt généré.\n";
