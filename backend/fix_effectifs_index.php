<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$kernel->handle(Illuminate\Http\Request::capture());

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;

echo "Current indices:\n";
$indices = DB::select("SHOW INDEXES FROM u2_couts_effectifs");
foreach ($indices as $index) {
    echo $index->Key_name . " -> " . $index->Column_name . "\n";
}

try {
    Schema::table('u2_couts_effectifs', function (Blueprint $table) {
        $table->dropUnique('u2_couts_effectif_unique');
    });
    echo "Dropped old unique index successfully.\n";
} catch (\Exception $e) {
    echo "Could not drop old index: " . $e->getMessage() . "\n";
}

try {
    Schema::table('u2_couts_effectifs', function (Blueprint $table) {
        $table->unique(['unite_id', 'month', 'year', 'type'], 'u2_effectifs_unique');
    });
    echo "Added new unique index successfully.\n";
} catch (\Exception $e) {
    echo "Could not add new index: " . $e->getMessage() . "\n";
}
