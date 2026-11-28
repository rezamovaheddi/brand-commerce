# scripts/loop/verify-live.ps1
# Adapted replacement for the original "rebuild-and-verify.ps1": in this repo the live
# servers (storefront :3000, API :3001) belong to a concurrent harness (Antigravity),
# so ZCode NEVER restarts or rebuilds them. This script only verifies the live surfaces
# the QA loop depends on (dev-mode hot reload covers code changes).
param(
    [string]$Base = "http://127.0.0.1:3000",
    [string]$Api  = "http://127.0.0.1:3001"
)
$ErrorActionPreference = "Continue"
$fail = 0
function Probe($name, $url, $tolerateCodes = @()) {
    try {
        $r = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 20
        Write-Host ("[OK]   {0,-28} -> HTTP {1}" -f $name, $r.StatusCode)
    } catch {
        $code = $null
        try { $code = $_.Exception.Response.StatusCode.value__ } catch {}
        if ($code -and $tolerateCodes -contains $code) {
            Write-Host ("[OK]   {0,-28} -> HTTP {1} (tolerated)" -f $name, $code)
        } else {
            Write-Host ("[FAIL] {0,-28} -> {1}" -f $name, ($(if ($code) { "HTTP $code" } else { $_.Exception.Message })))
            $script:fail++
        }
    }
}
Probe "storefront home"     "$Base/"
Probe "storefront products" "$Base/products"
Probe "api health"          "$Api/api/v1/health"
Probe "api readiness"       "$Api/api/v1/health/readiness" @(503)  # 503 = degraded, tolerated (DB may be down)

if ($script:fail -gt 0) { Write-Host "VERIFY-LIVE: FAILED ($script:fail surface(s) down)"; exit 1 }
Write-Host "VERIFY-LIVE: PASS"
