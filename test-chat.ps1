[CmdletBinding()]
param(
  [string]$BaseUrl = "http://localhost:3000",
  [string]$UserId = "powershell-smoke-$PID",
  [string]$Message = "Where can I download the Aether Client?"
)

$ErrorActionPreference = "Stop"

function Get-DotEnvValue {
  param(
    [Parameter(Mandatory)]
    [string]$Path,

    [Parameter(Mandatory)]
    [string]$Name
  )

  if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) {
    return $null
  }

  foreach ($line in Get-Content -LiteralPath $Path) {
    $trimmedLine = $line.Trim()

    if (
      $trimmedLine.Length -eq 0 -or
      $trimmedLine.StartsWith("#") -or
      -not $trimmedLine.Contains("=")
    ) {
      continue
    }

    $parts = $trimmedLine.Split("=", 2)

    if ($parts[0].Trim() -ne $Name) {
      continue
    }

    $value = $parts[1].Trim()

    if (
      $value.Length -ge 2 -and
      (($value.StartsWith('"') -and $value.EndsWith('"')) -or
        ($value.StartsWith("'") -and $value.EndsWith("'")))
    ) {
      $value = $value.Substring(1, $value.Length - 2)
    }

    return $value
  }

  return $null
}

$apiKey = $env:AETHER_AI_KEY

if ([string]::IsNullOrWhiteSpace($apiKey)) {
  $envPath = Join-Path $PSScriptRoot ".env"
  $apiKey = Get-DotEnvValue -Path $envPath -Name "AETHER_AI_KEY"
}

if ([string]::IsNullOrWhiteSpace($apiKey)) {
  throw "AETHER_AI_KEY was not found in the environment or local .env file."
}

$requestBody = @{
  userId = $UserId
  message = $Message
} | ConvertTo-Json

$response = Invoke-RestMethod `
  -Method Post `
  -Uri "$($BaseUrl.TrimEnd('/'))/chat" `
  -ContentType "application/json; charset=utf-8" `
  -Headers @{ "x-aether-key" = $apiKey } `
  -Body $requestBody

$response | ConvertTo-Json -Depth 5
