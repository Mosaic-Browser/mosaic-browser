# Mosaic Browser: the way in for AI agents that only talk to programs they
# start (the Claude desktop app, for one), to the browser's own MCP server.
#
# Each line in is a message of the agent's (MCP over stdio): it's sent on to
# the browser, on this computer, and the answer is a line out. Several can be
# on their way at once. The browser writes this file into its profile
# (Settings > AI agents has how it's started), with the server's address and
# the agent's key in MOSAIC_MCP_URL and MOSAIC_MCP_KEY.

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.Net.Http

$utf8 = New-Object System.Text.UTF8Encoding($false)
$in = New-Object System.IO.StreamReader([Console]::OpenStandardInput(), $utf8)
$out = New-Object System.IO.StreamWriter([Console]::OpenStandardOutput(), $utf8)
$out.NewLine = "`n"
$out.AutoFlush = $true

[System.Net.ServicePointManager]::DefaultConnectionLimit = 32
[System.Net.ServicePointManager]::Expect100Continue = $false
$handler = New-Object System.Net.Http.HttpClientHandler
$handler.UseProxy = $false
$handler.UseCookies = $false
$client = New-Object System.Net.Http.HttpClient($handler)
$client.Timeout = [TimeSpan]::FromMinutes(5)

# Sends a message on. Its answer's text is read as part of the same task.
function Send-Message([string] $line) {
  $request = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::Post, $env:MOSAIC_MCP_URL)
  $request.Content = New-Object System.Net.Http.StringContent($line, $utf8, 'application/json')
  [void] $request.Headers.TryAddWithoutValidation('Accept', 'application/json, text/event-stream')
  [void] $request.Headers.TryAddWithoutValidation('Authorization', "Bearer $env:MOSAIC_MCP_KEY")
  [void] $request.Headers.TryAddWithoutValidation('X-Mosaic-Bridge', 'stdio')
  return $client.SendAsync($request)
}

# Says that a request couldn't be done, if it was one (a notification has no id).
function Write-Problem([string] $line, [string] $problem) {
  try { $message = $line | ConvertFrom-Json } catch { return }
  if ($message -is [array] -or $null -eq $message.id -or $null -eq $message.method) { return }
  $answer = [ordered]@{ jsonrpc = '2.0'; id = $message.id; error = [ordered]@{ code = -32603; message = $problem } }
  $out.WriteLine((ConvertTo-Json $answer -Compress))
}

# What came back for a message, written out.
function Write-Answer($asked) {
  $task = $asked.Task
  if ($task.IsFaulted -or $task.IsCanceled) {
    Write-Problem $asked.Line 'Mosaic Browser is not running, or its AI agents are turned off (Settings > AI agents).'
    return
  }
  $text = $task.Result.Content.ReadAsStringAsync().Result.Trim()
  $status = [int] $task.Result.StatusCode
  if ($status -eq 401) {
    Write-Problem $asked.Line 'Mosaic Browser does not know this key: it may have been replaced or removed (Settings > AI agents).'
  } elseif ($text.StartsWith('{') -or $text.StartsWith('[')) {
    $out.WriteLine(($text -replace '[\r\n]+', ' '))
  } elseif ($status -ge 400) {
    Write-Problem $asked.Line "Mosaic Browser answered $status."
  }
}

$waiting = New-Object System.Collections.ArrayList
$reading = $in.ReadLineAsync()
$ended = $null
while ($true) {
  $tasks = New-Object 'System.Collections.Generic.List[System.Threading.Tasks.Task]'
  if (-not $ended) { $tasks.Add($reading) }
  foreach ($asked in $waiting) { $tasks.Add($asked.Task) }
  if ($tasks.Count -eq 0) { break }
  $first = [System.Threading.Tasks.Task]::WaitAny($tasks.ToArray(), 10000)
  # (The agent's gone: what it asked last is given a few seconds.)
  if ($ended -and ((Get-Date) - $ended).TotalSeconds -gt 10) { break }
  if ($first -lt 0) { continue }
  if (-not $ended -and $first -eq 0) {
    $line = $reading.Result
    if ($null -eq $line) { $ended = Get-Date; continue }
    if ($line.Trim()) { [void] $waiting.Add(@{ Line = $line; Task = (Send-Message $line) }) }
    $reading = $in.ReadLineAsync()
  } else {
    $at = if ($ended) { $first } else { $first - 1 }
    $asked = $waiting[$at]
    $waiting.RemoveAt($at)
    Write-Answer $asked
  }
}
