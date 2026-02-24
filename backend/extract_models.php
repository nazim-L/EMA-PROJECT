<?php
$content = file_get_contents(__DIR__ . '/app/Models/Unite/U2Models.php');
preg_match_all('/class\s+(\w+)\s+extends\s+U2BaseModel\s+\{\s+protected\s+\$table\s+=\s+\'([^\']+)\';\s+\}/', $content, $matches, PREG_SET_ORDER);
foreach($matches as $m) {
    file_put_contents(__DIR__ . '/app/Models/Unite/' . $m[1] . '.php', "<?php\n\nnamespace App\\Models\\Unite;\n\nclass {$m[1]} extends U2BaseModel\n{\n    protected \$table = '{$m[2]}';\n}\n");
}
unlink(__DIR__ . '/app/Models/Unite/U2Models.php');
echo 'Extracted ' . count($matches) . ' models.';
