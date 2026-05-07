<?php
// Test data flow - write results as PHP file
$baseUrl = 'http://127.0.0.1:8000/api/v1';
$lines = [];

function httpReq($url, $method = 'GET', $data = null, $token = null) {
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);
    $headers = ['Content-Type: application/json', 'Accept: application/json'];
    if ($token) $headers[] = "Authorization: Bearer $token";
    if ($method === 'POST') {
        curl_setopt($ch, CURLOPT_POST, true);
        if ($data) curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    }
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    return ['code' => $httpCode, 'data' => json_decode($response, true), 'raw' => $response];
}

function doLogin($email) {
    global $baseUrl;
    $r = httpReq("$baseUrl/login", 'POST', ['email' => $email, 'password' => 'password']);
    if ($r['code'] === 200 && isset($r['data']['access_token'])) {
        return ['token' => $r['data']['access_token'], 'user' => $r['data']['user']];
    }
    return null;
}

function w($msg) { global $lines; $lines[] = $msg; }

// LOGIN ALL USERS
w("## USER LOGIN TEST");
$emails = ['centretst@gmail.com','centresrtst@gmail.com','unitetst@gmail.com','zonetst@gmail.com','dgtst@gmail.com'];
$tokens = [];
foreach ($emails as $email) {
    $result = doLogin($email);
    if ($result) {
        $role = $result['user']['role']['slug'] ?? 'unknown';
        w("OK: $email (role=$role)");
        $tokens[$email] = $result['token'];
    } else {
        w("FAIL: $email");
    }
}

// CENTRE
w("");
w("## CENTRE LEVEL");
$ct = $tokens['centretst@gmail.com'] ?? null;
if ($ct) {
    $r = httpReq("$baseUrl/centre/communes", 'GET', null, $ct);
    $communes = $r['data']['data'] ?? $r['data'] ?? [];
    w("Communes count: " . count($communes));
    foreach ($communes as $c) {
        w("  commune: " . $c['name'] . " id=" . $c['id']);
    }
    
    if (count($communes) > 0) {
        $cid = $communes[0]['id'];
        $r = httpReq("$baseUrl/centre/communes/$cid/daily?date=" . date('Y-m-d'), 'GET', null, $ct);
        if (isset($r['data']['data']['id'])) {
            $d = $r['data']['data'];
            w("Daily: id=" . $d['id'] . " status=" . ($d['status'] ?? '?'));
        } else {
            w("Daily: none for today");
        }
    }
    
    $r = httpReq("$baseUrl/centre/daily/consolidated", 'GET', null, $ct);
    $c2 = $r['data']['data'] ?? $r['data'] ?? [];
    w("Consolidated: " . (is_array($c2) ? count($c2) : 0) . " records");
}

// UNITE
w("");
w("## UNITE LEVEL");
$ut = $tokens['unitetst@gmail.com'] ?? null;
if ($ut) {
    $r = httpReq("$baseUrl/unite/dashboard-stats", 'GET', null, $ut);
    w("Dashboard stats: HTTP " . $r['code']);
    if ($r['code'] === 200 && is_array($r['data'])) {
        foreach ($r['data'] as $k => $v) {
            if (!is_array($v)) w("  stat: $k = $v");
        }
    }
    
    $modules = ['U2CollecteDaily','U2CollecteStatique','U2CollecteTravaux',
        'U2WeeklyPreventive','U2WeeklyCurative','U2PointsNoirs',
        'U2SrStatique','U2SrExploitation','U2SrArret','U2SrDiagnostic',
        'U2MaintenanceBilan'];
    
    foreach ($modules as $m) {
        $r = httpReq("$baseUrl/unite/consolidated/$m", 'GET', null, $ut);
        if ($r['code'] === 200) {
            $data = $r['data']['data'] ?? [];
            if (empty($data) && isset($r['data'][0])) $data = $r['data'];
            $cnt = is_array($data) ? count($data) : 0;
            w("  module $m: $cnt records OK");
        } else {
            $msg = '';
            if (isset($r['data']['error'])) $msg = $r['data']['error'];
            elseif (isset($r['data']['message'])) $msg = $r['data']['message'];
            w("  module $m: ERROR " . $r['code'] . " $msg");
        }
    }
} else {
    w("FAIL: No unite token");
}

// ZONE
w("");
w("## ZONE LEVEL");
$zt = $tokens['zonetst@gmail.com'] ?? null;
if ($zt) {
    $eps = ['kpis'=>'/zone/kpis','unites'=>'/zone/unites','bilan'=>'/zone/dashboard-bilan','flux'=>'/zone/flux'];
    foreach ($eps as $name => $path) {
        $r = httpReq("$baseUrl$path", 'GET', null, $zt);
        if ($r['code'] === 200) {
            $d = $r['data'];
            $info = '';
            if (isset($d['data'])) $d = $d['data']; 
            if (is_array($d)) {
                foreach ($d as $k => $v) {
                    if (is_array($v)) $info .= "$k=" . count($v) . " ";
                    elseif (is_numeric($v)) $info .= "$k=$v ";
                }
            }
            w("  $name: OK ($info)");
        } else {
            $msg = $r['data']['message'] ?? '';
            w("  $name: ERROR " . $r['code'] . " $msg");
        }
    }
} else {
    w("FAIL: No zone token");
}

// DG
w("");
w("## DG LEVEL");
$dt = $tokens['dgtst@gmail.com'] ?? null;
if ($dt) {
    $eps = ['dashboard'=>'/dg/dashboard','ranking'=>'/dg/dashboard/ranking','zones'=>'/dg/zones','alerts'=>'/dg/alerts','bilan_status'=>'/dg/bilan/status','filters'=>'/dg/bilan/filters-metadata'];
    foreach ($eps as $name => $path) {
        $r = httpReq("$baseUrl$path", 'GET', null, $dt);
        if ($r['code'] === 200) {
            $d = $r['data'];
            $info = '';
            if (isset($d['data'])) $d = $d['data'];
            if (is_array($d)) {
                foreach ($d as $k => $v) {
                    if (is_array($v)) $info .= "$k=" . count($v) . " ";
                    elseif (is_numeric($v)) $info .= "$k=$v ";
                }
            }
            w("  $name: OK ($info)");
        } else {
            $msg = $r['data']['message'] ?? substr($r['raw'] ?? '', 0, 80);
            w("  $name: ERROR " . $r['code'] . " $msg");
        }
    }
    
    w("");
    w("## DG BILAN MODULE DATA");
    $dgMods = ['collecte_daily','collecte_statique','sr_statique','maintenance','points_noirs'];
    foreach ($dgMods as $mod) {
        $r = httpReq("$baseUrl/dg/bilan/module-data?module=$mod", 'GET', null, $dt);
        if ($r['code'] === 200) {
            $d = $r['data']['records'] ?? [];
            $cnt = is_array($d) ? count($d) : 0;
            w("  $mod: $cnt records OK");
        } else {
            $msg = $r['data']['message'] ?? $r['data']['error'] ?? '';
            w("  $mod: ERROR " . $r['code'] . " $msg");
        }
    }
} else {
    w("FAIL: No DG token");
}

// Write as PHP with heredoc to avoid encoding issues
$content = "<?php\n/*\n" . implode("\n", $lines) . "\n*/\n";
file_put_contents(__DIR__ . '/test_results_output.php', $content);
echo "DONE\n";
