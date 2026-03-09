<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$kernel->handle(Illuminate\Http\Request::capture());

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;

echo "Fixing foreign key dependency...\n";

try {
    DB::statement("ALTER TABLE u2_couts_effectifs DROP FOREIGN KEY u2_couts_effectifs_unite_id_foreign");
    echo "Dropped foreign key.\n";
} catch (\Exception $e) {
    echo "Warning (FK drop): " . $e->getMessage() . "\n";
}

try {
    DB::statement("ALTER TABLE u2_couts_effectifs DROP INDEX u2_couts_effectif_unique");
    echo "Dropped old unique index successfully.\n";
} catch (\Exception $e) {
    echo "Warning (Index drop): " . $e->getMessage() . "\n";
}

try {
    DB::statement("ALTER TABLE u2_couts_effectifs ADD CONSTRAINT u2_couts_effectifs_unite_id_foreign FOREIGN KEY (unite_id) REFERENCES unites(id) ON DELETE CASCADE");
    echo "Restored foreign key.\n";
} catch (\Exception $e) {
    echo "Warning (FK add): " . $e->getMessage() . "\n";
}

echo "\nCurrent indices:\n";
$indices = DB::select("SHOW INDEXES FROM u2_couts_effectifs");
foreach ($indices as $index) {
    echo $index->Key_name . " -> " . $index->Column_name . "\n";
}
