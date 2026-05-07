$body = '{"email":"admin@ona.dz","password":"admin123"}'
$loginData = (Invoke-WebRequest -Uri "http://127.0.0.1:8000/api/v1/login" -Method POST -Body $body -ContentType "application/json" -UseBasicParsing).Content | ConvertFrom-Json
$token = $loginData.access_token
$headers = @{"Authorization"="Bearer $token"; "Accept"="application/json"}

$routes = @(
    "/api/v1/admin/zones",
    "/api/v1/admin/unites",
    "/api/v1/admin/centres",
    "/api/v1/admin/users",
    "/api/v1/admin/dashboard/stats",
    "/api/v1/zone/kpis?month=3&year=2026",
    "/api/v1/zone/dashboard-bilan?month=3&year=2026",
    "/api/v1/zone/flux?month=3&year=2026",
    "/api/v1/zone/compare?month=3&year=2026",
    "/api/v1/dg/dashboard/?month=3&year=2026",
    "/api/v1/dg/bilan/status?month=3&year=2026",
    "/api/v1/dg/zones",
    "/api/v1/dg/alerts?month=3&year=2026",
    "/api/v1/dg/bilan/module-data?module=collecte_daily&month=3&year=2026",
    "/api/v1/centre/me",
    "/api/v1/centre/communes"
)

foreach ($route in $routes) {
    try {
        $r = Invoke-WebRequest -Uri "http://127.0.0.1:8000$route" -Headers $headers -UseBasicParsing
        Write-Output "OK $($r.StatusCode): $route"
    } catch {
        $errStatus = $_.Exception.Response.StatusCode.value__
        $stream = $_.Exception.Response.GetResponseStream()
        $reader = [System.IO.StreamReader]::new($stream)
        $errBody = $reader.ReadToEnd()
        Write-Output "ERROR $errStatus : $route -> $errBody"
    }
}
