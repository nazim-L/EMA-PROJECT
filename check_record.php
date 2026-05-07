<?php
require __DIR__.'/backend/vendor/autoload.php';
$app = require_once __DIR__.'/backend/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Unite\U2EnergieStep;

$id = 1;
$record = U2EnergieStep::find($id);

if ($record) {
    echo "ID: " . $record->id . "\n";
    echo "Status: " . $record->status . "\n";
    echo "Unite ID: " . $record->unite_id . "\n";
    echo "Created At: " . $record->created_at . "\n";
    echo "Updated At: " . $record->updated_at . "\n";
} else {
    echo "Record not found.\n";
}
