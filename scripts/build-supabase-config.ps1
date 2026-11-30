param(
  [string]$EnvPath,
  [string]$OutputPath
)

$repoRoot = Split-Path -Parent $PSScriptRoot
if (-not $EnvPath) {
  $EnvPath = Join-Path $repoRoot ".env"
}
if (-not $OutputPath) {
  $OutputPath = Join-Path $repoRoot "supabase-config.js"
}

if (-not (Test-Path -LiteralPath $EnvPath -PathType Leaf)) {
  throw "Environment file not found: $EnvPath"
}

$values = @{}
foreach ($line in Get-Content -LiteralPath $EnvPath) {
  $trimmedLine = $line.Trim()
  if ([string]::IsNullOrWhiteSpace($trimmedLine) -or $trimmedLine.StartsWith("#")) {
    continue
  }
  if ($trimmedLine -notmatch '^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$') {
    throw "Invalid .env entry. Use KEY=value format."
  }

  $name = $Matches[1]
  $value = $Matches[2]
  if ($value.Length -ge 2 -and
      (($value.StartsWith('"') -and $value.EndsWith('"')) -or
       ($value.StartsWith("'") -and $value.EndsWith("'")))) {
    $value = $value.Substring(1, $value.Length - 2)
  }
  $values[$name] = $value
}

$projectUrl = $values["SUPABASE_URL"]
$publishableKey = $values["SUPABASE_PUBLISHABLE_KEY"]
if ([string]::IsNullOrWhiteSpace($projectUrl) -or [string]::IsNullOrWhiteSpace($publishableKey)) {
  throw "Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in .env before building."
}

try {
  $parsedUrl = [Uri]$projectUrl
} catch {
  throw "SUPABASE_URL must be a valid absolute URL."
}
if (-not $parsedUrl.IsAbsoluteUri -or
    ($parsedUrl.Scheme -ne "https" -and
     -not ($parsedUrl.Scheme -eq "http" -and $parsedUrl.IsLoopback))) {
  throw "SUPABASE_URL must use HTTPS (HTTP is allowed only for localhost)."
}

if ($publishableKey.StartsWith("sb_secret_", [StringComparison]::OrdinalIgnoreCase)) {
  throw "Do not use a Supabase secret or service-role key in the browser config."
}
if ($publishableKey.StartsWith("eyJ", [StringComparison]::Ordinal)) {
  $segments = $publishableKey.Split(".")
  if ($segments.Length -ne 3) {
    throw "Legacy Supabase keys must be an anon JWT, not a service-role key."
  }

  $payload = $segments[1].Replace("-", "+").Replace("_", "/")
  while (($payload.Length % 4) -ne 0) {
    $payload += "="
  }
  try {
    $claimsJson = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($payload))
    $claims = $claimsJson | ConvertFrom-Json
  } catch {
    throw "Could not validate the legacy Supabase key. Use a publishable key or anon JWT."
  }
  if ($claims.role -ne "anon") {
    throw "The legacy key must have the anon role. Never use a service-role key in the browser."
  }
} elseif (-not $publishableKey.StartsWith("sb_publishable_", [StringComparison]::Ordinal)) {
  throw "Use a Supabase publishable key (sb_publishable_...) or a legacy anon JWT."
}

$urlLiteral = ConvertTo-Json -InputObject $projectUrl -Compress
$keyLiteral = ConvertTo-Json -InputObject $publishableKey -Compress
$config = @"
window.SUPABASE_CONFIG = Object.freeze({
  url: $urlLiteral,
  anonKey: $keyLiteral
});
"@

$resolvedOutputPath = [IO.Path]::GetFullPath($OutputPath)
$outputDirectory = Split-Path -Parent $resolvedOutputPath
if (-not (Test-Path -LiteralPath $outputDirectory -PathType Container)) {
  New-Item -ItemType Directory -Path $outputDirectory -Force | Out-Null
}
$utf8WithoutBom = New-Object System.Text.UTF8Encoding($false)
[IO.File]::WriteAllText($resolvedOutputPath, $config, $utf8WithoutBom)
Write-Output "Generated supabase-config.js. The publishable/anon key is public in the browser."
