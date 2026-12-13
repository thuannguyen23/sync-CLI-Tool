# Personal Windows profile. No credentials or business-specific integrations.
[CmdletBinding(SupportsShouldProcess)]
param([switch]$InstallTools, [switch]$InstallAgentClis, [switch]$SkipMcp)
$ErrorActionPreference = 'Stop'
function Run-Checked([string]$Command, [string[]]$Arguments) {
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Command failed ($LASTEXITCODE)" }
}
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Install Node.js >=24.15 first.' }
if ([version]((& node --version).TrimStart('v')) -lt [version]'24.15.0') { throw 'Node.js >=24.15 required.' }
if ($InstallTools -and $PSCmdlet.ShouldProcess('Windows user tools', 'Install Codegraph, context-mode and RTK')) {
    Run-Checked npm.cmd @('install', '-g', '@colbymchenry/codegraph', 'context-mode')
    Run-Checked winget @('install', '--id', 'rtk-ai.rtk', '--exact', '--silent', '--accept-package-agreements', '--accept-source-agreements')
}
if ($InstallAgentClis -and $PSCmdlet.ShouldProcess('Windows agent CLIs', 'Install Copilot CLI, OpenCode v2 and Antigravity CLI')) {
    Run-Checked npm.cmd @('install', '-g', '@github/copilot', '@opencode/cli')
    $installer = Join-Path ([IO.Path]::GetTempPath()) ('agy-install-' + [guid]::NewGuid() + '.ps1')
    Invoke-WebRequest 'https://antigravity.google/cli/install.ps1' -OutFile $installer
    & $installer
    if (-not $?) { throw 'Antigravity installer failed' }
}
$codexDir = if ($env:CODEX_HOME) { $env:CODEX_HOME } else { Join-Path $env:USERPROFILE '.codex' }
$targets = @($codexDir, (Join-Path $env:USERPROFILE '.codex'))
$skillSources = @((Join-Path $PSScriptRoot 'skills'), (Join-Path $PSScriptRoot 'windows-skills'))
$personalSkills = @($skillSources | Where-Object { Test-Path $_ } | ForEach-Object { Get-ChildItem -LiteralPath $_ -Directory })
foreach ($relative in @('.gemini/config', '.gemini/antigravity-cli', '.gemini/antigravity-ide', '.gemini/antigravity', '.config/opencode')) {
    $candidate = Join-Path $env:USERPROFILE $relative
    if (Test-Path $candidate) { $targets += $candidate }
}
foreach ($target in ($targets | Select-Object -Unique)) {
    $skillsDir = Join-Path $target 'skills'
    if ($PSCmdlet.ShouldProcess($skillsDir, 'Create skill destination')) { New-Item -ItemType Directory -Force $skillsDir | Out-Null }
    foreach ($skill in $personalSkills) {
        if ($skill.Name -match '^(ecb-|forbes-|ctx-)') { continue }
        if (-not (Test-Path (Join-Path $skill.FullName 'SKILL.md'))) { continue }
        $dest = Join-Path $skillsDir $skill.Name
        if (Get-Item -LiteralPath $dest -Force -ErrorAction SilentlyContinue) { continue }
        if ($PSCmdlet.ShouldProcess($dest, 'Link personal skill (junction)')) {
            New-Item -ItemType Junction -Path $dest -Target $skill.FullName | Out-Null
        }
    }
}
if (-not $SkipMcp) {
    # Codex owns TOML parsing/merging. Existing entries are never replaced.
    $existing = & codex mcp list --json
    if ($LASTEXITCODE -ne 0) { throw 'Cannot read Codex MCP configuration; refusing writes.' }
    $names = @((($existing -join "`n") | ConvertFrom-Json) | ForEach-Object { $_.name })
    $servers = @{
        'context7' = @('npx.cmd', '-y', '@upstash/context7-mcp@latest')
        'sequential-thinking' = @('npx.cmd', '-y', '@modelcontextprotocol/server-sequential-thinking@latest')
        'codegraph' = @('codegraph.cmd', 'serve', '--mcp')
        'context-mode' = @('context-mode.cmd', 'server', '--agent', 'codex')
    }
    foreach ($name in ($servers.Keys | Sort-Object)) {
        if ($names -contains $name) { Write-Host "Preserved existing MCP: $name"; continue }
        $command = $servers[$name][0]
        if (-not (Get-Command $command -ErrorAction SilentlyContinue)) { Write-Warning "Missing $command; skipped $name"; continue }
        if ($PSCmdlet.ShouldProcess("Codex MCP $name", 'Register')) {
            $config = Join-Path $codexDir 'config.toml'
            if (Test-Path $config) { Copy-Item -LiteralPath $config -Destination "$config.personal-$([guid]::NewGuid()).bak" }
            Run-Checked codex (@('mcp', 'add', $name, '--') + $servers[$name])
        }
    }
}
Write-Host 'Personal skill sync finished. MCP registration targets Codex; RTK is a CLI, not an MCP. Existing personal integrations were preserved.'
