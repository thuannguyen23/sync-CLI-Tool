#!/usr/bin/env node
/**
 * sync-hooks.mjs — Merge context-mode + herdr hooks into Codex, Antigravity and OpenCode.
 *
 * RTK hooks are handled separately by `rtk init` native commands (setup.sh Step 5).
 * MCP servers (context7, mysql, etc.) are handled by sync-mcp.mjs (Step 6).
 *
 * This script (Step 7) is responsible for:
 *   - Antigravity: native managed context-mode and RTK plugins
 *   - Codex: native hooks and the installed context-mode MCP
 *   - OpenCode: context-mode MCP and V2 RTK plugin discovery
 *
 * Idempotent: safe to run multiple times.
 * Non-destructive: merges entries, preserves RTK hooks and other unmanaged config.
 *
 * Design: For each hooks file, the script identifies entries by a unique keyword
 * in the command string (e.g. "context-mode", "herdr"). It adds missing entries
 * and leaves everything else (like RTK hooks) untouched.
 */

import {
  readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync,
  symlinkSync, unlinkSync, lstatSync, realpathSync, cpSync, chmodSync, renameSync, mkdtempSync, rmSync, copyFileSync, constants
} from 'fs'
import { join, dirname } from 'path'
import { execSync, execFileSync } from 'child_process'
import { homedir } from 'os'
import { createHash } from 'node:crypto'

import { backupFile, codexHome, openCodeConfigPath, readConfig } from './config-utils.mjs'
import { validAgyPlugin } from './install-agy-context-mode.mjs'

const HOME = homedir()

// ─── Terminal colours ───────────────────────────────────────────────────────
const GREEN = '\x1b[32m', YELLOW = '\x1b[33m', RED = '\x1b[31m'
const DIM = '\x1b[2m', NC = '\x1b[0m'
const ok   = msg => console.log(`${GREEN}✅ ${msg}${NC}`)
const warn = msg => console.log(`${YELLOW}⚠️  ${msg}${NC}`)
const err  = msg => { process.exitCode = 1; console.error(`${RED}❌ ${msg}${NC}`) }
const info = msg => console.log(`${DIM}   ${msg}${NC}`)

// ─── Helpers ────────────────────────────────────────────────────────────────

function readJSON(path) {
  return readConfig(path)
}

function backupIfNeeded(path) {
  backupFile(path)
}

function writeJSON(path, data) {
  mkdirSync(dirname(path), { recursive: true })
  backupIfNeeded(path)
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n', { mode: 0o600 })
  chmodSync(path, 0o600)
}

function hasCmd(cmd) {
  try { execSync(`which ${cmd}`, { stdio: 'ignore' }); return true }
  catch { return false }
}

function shellQuote(value) {
  return "'" + value.replaceAll("'", "'\\''") + "'"
}

function resolveRtkBinary() {
  const preferred = join(HOME, '.local', 'bin', 'rtk')
  const binary = existsSync(preferred) ? preferred : execFileSync('which', ['rtk'], { encoding: 'utf8' }).trim()
  const version = execFileSync(binary, ['--version'], { encoding: 'utf8' }).trim()
  if (!/^rtk \d+\.\d+\.\d+/.test(version)) throw new Error(`Not Rust Token Killer: ${binary}`)
  return binary
}

function repairRtkNodeCollision() {
  if (!hasCmd('rtk')) return
  const canonical = resolveRtkBinary()
  const entry = join(dirname(process.execPath), 'rtk')
  if (!entry.startsWith(HOME + '/') || !existsSync(entry) || entry === canonical) return
  const target = realpathSync(entry)
  if (target !== realpathSync(canonical)) {
    const version = execFileSync(entry, ['--version'], { encoding: 'utf8' }).trim()
    if (!/^rtk \d+\.\d+\.\d+/.test(version)) {
      const pkg = join(dirname(dirname(target)), 'package.json')
      if (!target.endsWith('/node_modules/rtk/bin/rtk.js') || !existsSync(pkg) ||
          !/release tool/i.test(readJSON(pkg).description || '')) return
      const backup = entry + '.release-tool-backup'
      if (existsSync(backup)) throw new Error(`RTK collision backup already exists: ${backup}`)
      renameSync(entry, backup)
    } else if (readFileSync(entry).equals(readFileSync(canonical))) return
  }
  // AGY's terminal sandbox cannot follow an external ~/.local/bin symlink.
  // Keep an actual, verified binary in its existing Node bin directory.
  const staged = entry + `.sync-${process.pid}`
  cpSync(canonical, staged); chmodSync(staged, 0o755); renameSync(staged, entry)
  ok('RTK      Node bin uses Rust Token Killer; release tool entry retained as backup')
}

function trustCodexRtk(codexDir) {
  const file = join(codexDir, 'hooks.json')
  const hooks = readJSON(file).hooks || {}
  const nativeCommand = `${shellQuote(resolveRtkBinary())} hook codex`
  const configFile = join(codexDir, 'config.toml')
  let text = existsSync(configFile) ? readFileSync(configFile, 'utf8') : ''
  const sort = value => Array.isArray(value) ? value.map(sort) : value && typeof value === 'object'
    ? Object.fromEntries(Object.keys(value).sort().map(k => [k, sort(value[k])])) : value
  for (const [gi, group] of (hooks.PreToolUse || []).entries()) {
    for (const [hi, hook] of (group.hooks || []).entries()) {
      if (hook.command !== nativeCommand) continue
      const identity = { event_name: 'pre_tool_use', hooks: [{ ...hook, async: false }] }
      if (group.matcher !== undefined) identity.matcher = group.matcher
      const hash = 'sha256:' + createHash('sha256').update(JSON.stringify(sort(identity))).digest('hex')
      const header = `[hooks.state.${JSON.stringify(`${realpathSync(file)}:pre_tool_use:${gi}:${hi}`)}]`
      const start = text.indexOf(header)
      const next = start < 0 ? -1 : text.indexOf('\n[', start + header.length)
      const end = next < 0 ? text.length : next
      const section = start < 0 ? header : text.slice(start, end).split('\n')
        .filter(line => !/^\s*(trusted_hash|trusted_content_hash|enabled)\s*=/.test(line)).join('\n').trimEnd()
      const replacement = `${section}\nenabled = true\ntrusted_hash = ${JSON.stringify(hash)}\n`
      text = start < 0 ? text.trimEnd() + '\n\n' + replacement : text.slice(0, start) + replacement + text.slice(end)
    }
  }
  backupIfNeeded(configFile)
  writeFileSync(configFile, text, { mode: 0o600 }); chmodSync(configFile, 0o600)
}

function safeSymlink(src, dst) {
  if (!existsSync(src)) return false
  mkdirSync(dirname(dst), { recursive: true })
  try {
    const stat = lstatSync(dst)
    if (stat.isSymbolicLink()) unlinkSync(dst)
    else return false // real file/dir exists — don't overwrite
  } catch { /* doesn't exist, safe to create */ }
  symlinkSync(src, dst)
  return true
}

/**
 * Find context-mode npm global package directory.
 * Returns the package root (e.g. /home/user/.nvm/.../context-mode) or null.
 */
function findContextModePkg() {
  try {
    const root = execSync('npm root -g', {
      encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore']
    }).trim()
    const pkg = join(root, 'context-mode')
    if (existsSync(join(pkg, 'configs')) || existsSync(join(pkg, 'package.json'))) return pkg
  } catch { /* npm not available */ }
  return null
}

function allowAgyManagedSkillReads() {
  const skillsLink = join(HOME, '.agents', 'skills')
  if (!existsSync(skillsLink)) return

  const skillsPath = realpathSync(skillsLink)
  const settingsPath = join(HOME, '.gemini', 'antigravity-cli', 'settings.json')
  const settings = readJSON(settingsPath) || {}
  if (!settings.permissions) settings.permissions = {}
  if (!Array.isArray(settings.permissions.allow)) settings.permissions.allow = []

  const permissions = [
    `read_file(${skillsPath})`,
    'mcp(codegraph/codegraph_explore)',
  ]
  const missing = permissions.filter(
    permission => !settings.permissions.allow.includes(permission),
  )
  if (missing.length > 0) {
    settings.permissions.allow.push(...missing)
    writeJSON(settingsPath, settings)
    ok('AGY      permissions (managed skills + Codegraph explore)')
  }
}

function cleanupLegacyAgyContextRule() {
  // Previous setup versions created this external symlink without frontmatter.
  // Remove only that symlink; never delete a user-authored regular rule file.
  const legacyRulePath = join(HOME, '.gemini', 'config', 'rules', 'context-mode.md')
  try {
    if (lstatSync(legacyRulePath).isSymbolicLink()) {
      unlinkSync(legacyRulePath)
      info('AGY      legacy context-mode rule symlink removed')
    }
  } catch { /* no legacy rule */ }
}

// ─── Hook merge helpers ─────────────────────────────────────────────────────

/**
 * Ensure a hook entry exists in a Codex-style hooks object.
 * Format: hooks[Event] = [{ hooks: [{ type, command, timeout? }], matcher? }]
 * Same structure as AGY but with different event names and optional fields.
 */
function ensureCodexHook(hooks, event, entry, identifier, replaceExisting = false) {
  if (!hooks[event]) hooks[event] = []
  const exists = hooks[event].some(group =>
    (group.hooks || []).some(h => (h.command || '').includes(identifier))
  )
  if (!exists) { hooks[event].push(entry); return true }
  if (!replaceExisting) return false

  // Refresh only the managed hook; retain other commands even in a shared group.
  const updated = hooks[event].flatMap(group => {
    const remaining = (group.hooks || []).filter(h =>
      !(h.command || '').includes(identifier))
    if (remaining.length === (group.hooks || []).length) return [group]
    return remaining.length ? [{ ...group, hooks: remaining }] : []
  })
  updated.push(entry)
  if (JSON.stringify(updated) === JSON.stringify(hooks[event])) return false
  hooks[event] = updated
  return true
}

// ─── 2. AGY CLI (Antigravity) ───────────────────────────────────────────────

function syncAgy() {
  // ── 2a. RTK Plugin for AGY ──
  if (hasCmd('rtk')) {
    const rtkPluginSrc = join(dirname(new URL(import.meta.url).pathname), '..', 'plugins', 'antigravity', 'rtk')
    if (existsSync(join(rtkPluginSrc, 'plugin.json'))) {
      const rtkDstGlobal = join(HOME, '.gemini', 'config', 'plugins', 'rtk')
      const rtkDstCli    = join(HOME, '.gemini', 'antigravity-cli', 'plugins', 'rtk')
      const rtkDstIde    = join(HOME, '.gemini', 'antigravity-ide', 'plugins', 'rtk')

      cpSync(rtkPluginSrc, rtkDstGlobal, { recursive: true, force: true })
      cpSync(rtkPluginSrc, rtkDstCli,    { recursive: true, force: true })
      cpSync(rtkPluginSrc, rtkDstIde,    { recursive: true, force: true })
      for (const dst of [rtkDstGlobal, rtkDstCli, rtkDstIde]) {
        const file = join(dst, 'hooks.json')
        const hooks = readJSON(file)
        for (const group of hooks['rtk-rewrite']?.PreToolUse || []) {
          for (const hook of group.hooks || []) hook.command = `${shellQuote(resolveRtkBinary())} hook antigravity`
        }
        writeJSON(file, hooks)
      }
      ok('AGY      RTK plugin installed (Global, CLI, IDE)')
    }
  }

  const agyPrefix = join(HOME, '.local/share/sync-cli-tool/context-mode-agy')
  const agyPluginPkg = join(agyPrefix, 'node_modules/antigravity-plugin-context-mode')
  const agyDbPath = join(HOME, '.local/state/sync-cli-tool/context-mode-agy-data/context.db')
  if (!validAgyPlugin(agyPrefix)) {
    warn('AGY      antigravity-plugin-context-mode not installed — skipping (run: node scripts/install-agy-context-mode.mjs)')
    return
  }

  mkdirSync(dirname(agyDbPath), { recursive: true, mode: 0o700 })
  const bases = ['config', 'antigravity-cli', 'antigravity-ide']
  for (const base of bases) {
    const dst = join(HOME, '.gemini', base, 'plugins/context-mode')
    const previousHooks = existsSync(join(dst, 'hooks.json')) ? readJSON(join(dst, 'hooks.json')) : {}
    for (const file of ['hooks.json', 'mcp_config.json', 'plugin.json']) {
      const current = join(dst, file)
      if (!existsSync(current)) continue
      backupFile(current)
      const content = readFileSync(current)
      if (!content.equals(readFileSync(current + '.bak'))) {
        const digest = createHash('sha256').update(content).digest('hex').slice(0, 16)
        try { copyFileSync(current, current + '.bak.' + digest, constants.COPYFILE_EXCL) }
        catch (error) { if (error.code !== 'EEXIST') throw error }
      }
    }
    // Keep rule backups outside dst/rules/ so Antigravity does not load *.bak files as active rules.
    const ruleBackupDir = join(HOME, '.local/state/sync-cli-tool/plugin-backups', base, 'context-mode')
    const rulesDir = join(dst, 'rules')
    if (existsSync(rulesDir)) {
      for (const name of readdirSync(rulesDir)) {
        const ruleFile = join(rulesDir, name)
        if (name.includes('.bak') && lstatSync(ruleFile).isFile()) {
          mkdirSync(ruleBackupDir, { recursive: true, mode: 0o700 })
          const archive = join(ruleBackupDir, name)
          try { copyFileSync(ruleFile, archive, constants.COPYFILE_EXCL); chmodSync(archive, 0o600) }
          catch (error) { if (error.code !== 'EEXIST') throw error }
          unlinkSync(ruleFile)
        }
      }
    }
    cpSync(agyPluginPkg, dst, { recursive: true, force: true })
    for (const stale of ['rules/context-mode.md', 'hooks/hooks.json']) {
      const stalePath = join(dst, stale)
      if (existsSync(stalePath)) unlinkSync(stalePath)
    }
    cleanupLegacyAgyContextRule()
    const hookFile = join(dst, 'hooks.json')
    const hooks = readJSON(hookFile)
    for (const [name, definition] of Object.entries(previousHooks)) {
      if (name !== 'hooks' && name !== 'context-mode' && !Object.hasOwn(hooks, name)) hooks[name] = definition
    }
    for (const [event, groups] of Object.entries(previousHooks.hooks || {})) {
      if (!Array.isArray(groups)) continue
      for (const group of groups) {
        const handlers = (group.hooks || [group]).filter(h => !/\bhook antigravity-cli (?:pretooluse|posttooluse|stop)\s*$/.test(String(h.command || '')))
        if (!handlers.length) continue
        hooks.hooks ||= {}; hooks.hooks[event] ||= []
        hooks.hooks[event].push(group.hooks ? { ...group, hooks: handlers } : handlers[0])
      }
    }
    const rewriteCommand = cmd => {
      const match = String(cmd || '').match(/^\s*node\s+\.\/(hooks\/[^\s]+\.js)\s*$/)
      if (!match) return cmd
      return `CONTEXT_MODE_DB_PATH=${shellQuote(agyDbPath)} ${shellQuote(process.execPath)} ${shellQuote(join(dst, match[1]))}`
    }
    if (hooks['context-mode'] && typeof hooks['context-mode'] === 'object') {
      for (const entries of Object.values(hooks['context-mode'])) {
        if (!Array.isArray(entries)) continue
        for (const entry of entries) {
          if (Array.isArray(entry.hooks)) {
            for (const hook of entry.hooks) hook.command = rewriteCommand(hook.command)
          } else if (entry && typeof entry === 'object' && 'command' in entry) {
            entry.command = rewriteCommand(entry.command)
          }
        }
      }
    }
    writeJSON(hookFile, hooks)
    const pluginMcp = {
      command: process.execPath,
      args: [join(dst, 'server.js')],
      env: { CONTEXT_MODE_DB_PATH: agyDbPath },
    }
    writeJSON(join(dst, 'mcp_config.json'), { mcpServers: { ctx: pluginMcp } })
    const sidecarPath = join(dst, 'sidecars/dashboard/sidecar.json')
    if (existsSync(sidecarPath)) {
      const sidecar = readJSON(sidecarPath)
      sidecar.command = process.execPath
      sidecar.args = [join(dst, 'sidecars/dashboard/server.mjs')]
      sidecar.env = { ...(sidecar.env || {}), CONTEXT_MODE_DB_PATH: agyDbPath }
      writeJSON(sidecarPath, sidecar)
    }
  }
  for (const base of ['config', 'antigravity-cli', 'antigravity-ide', 'antigravity']) {
    const file = join(HOME, '.gemini', base, 'mcp_config.json')
    const config = readJSON(file) || {}
    config.mcpServers ||= {}
    const legacyEntry = config.mcpServers['context-mode']
    if (legacyEntry && (
      String(legacyEntry.command || '').includes('context-mode') ||
      (Array.isArray(legacyEntry.args) && legacyEntry.args.some(a => String(a).includes('context-mode')))
    )) {
      delete config.mcpServers['context-mode']
    }
    const pluginBase = base === 'antigravity' ? 'config' : base
    config.mcpServers.ctx = {
      $typeName: 'exa.cascade_plugins_pb.CascadePluginCommandTemplate',
      command: process.execPath,
      args: [join(HOME, '.gemini', pluginBase, 'plugins/context-mode/server.js')],
      env: { CONTEXT_MODE_DB_PATH: agyDbPath },
    }
    writeJSON(file, config)
  }
  allowAgyManagedSkillReads()
  if (hasCmd('agy')) execFileSync('agy', ['plugin', 'enable', 'context-mode'], { stdio: 'pipe' })
  ok('AGY      antigravity-plugin-context-mode plugin and MCP configured')
}

// ─── 3. Codex CLI ───────────────────────────────────────────────────────────

// Upstream setup renders host-specific tool names into these command skills.
// Detach directory symlinks first so its writes cannot reach canonical sources.
function detachContextCommandSkills(skillsDir) {
  for (const name of ['ctx-doctor', 'ctx-stats', 'ctx-upgrade']) {
    const target = join(skillsDir, name)
    let stat
    try { stat = lstatSync(target) } catch (error) {
      if (error.code === 'ENOENT') continue
      throw error
    }
    if (!stat.isSymbolicLink()) continue
    const source = realpathSync(target)
    const staged = mkdtempSync(join(skillsDir, `.${name}-sync-`))
    try {
      cpSync(source, staged, { recursive: true, dereference: true })
      unlinkSync(target)
      renameSync(staged, target)
    } catch (error) {
      // Restore the link if replacement failed after unlinking it.
      try { lstatSync(target) } catch (missing) {
        if (missing.code === 'ENOENT') symlinkSync(source, target, 'dir')
      }
      throw error
    } finally {
      rmSync(staged, { recursive: true, force: true })
    }
  }
}

function retireOrphanCodexMarketplace(codexDir) {
  const file = join(codexDir, 'config.toml')
  if (!existsSync(file)) return
  const text = readFileSync(file, 'utf8')
  // Native MCP/hooks do not need a Git marketplace. Retire only the known
  // orphan registration; keep custom sources and any configured/cached plugin.
  if (!/^\s*\[\s*marketplaces(?:\s*\.|\s*\])/m.test(text) || text.includes('@context-mode')) return
  const cache = join(codexDir, 'plugins', 'cache', 'context-mode')
  if (existsSync(cache) && readdirSync(cache).length) return
  const options = { env: { ...process.env, CODEX_HOME: codexDir }, encoding: 'utf8', timeout: 15_000 }
  const listed = JSON.parse(execFileSync('codex', ['plugin', 'marketplace', 'list', '--json'], options))
  const entry = listed.marketplaces?.find(item => item.name === 'context-mode')
  const source = entry?.marketplaceSource
  if (source?.sourceType !== 'git' || ![
    'https://github.com/mksglu/context-mode.git', 'https://github.com/mksglu/context-mode',
  ].includes(source.source)) return
  backupIfNeeded(file)
  execFileSync('codex', ['plugin', 'marketplace', 'remove', 'context-mode', '--json'], options)
  ok('Codex    retired orphan context-mode Git marketplace; native MCP/hooks retained')
}

function syncCodex(ctxPkgDir) {
  const codexDir = codexHome()
  const hooksPath = join(codexDir, 'hooks.json')
  const config = readJSON(hooksPath) || { hooks: {} }
  if (!config.hooks) config.hooks = {}
  const hooks = config.hooks
  let changed = false

  // Herdr SessionStart (Codex format: nested hooks array with type+command)
  const herdrScript = join(HOME, '.codex', 'herdr-agent-state.sh')
  if (existsSync(herdrScript)) {
    changed |= ensureCodexHook(hooks, 'SessionStart', {
      hooks: [{
        command: `bash '${herdrScript}' session`,
        timeout: 10,
        type: 'command'
      }]
    }, 'herdr')
  }

  // Marketplace metadata alone does not install a plugin. Use the installed
  // package's native adapter, without fetching or installing any dependency.
  if (hasCmd('context-mode') && ctxPkgDir) {
    const version = readJSON(join(ctxPkgDir, 'package.json')).version || ''
    const v2 = Number.parseInt(version, 10) >= 2
    const templatePath = v2 ? join(ctxPkgDir, 'hooks', 'codex.json') : join(ctxPkgDir, 'configs', 'codex', 'hooks.json')
    if (v2 && !existsSync(templatePath)) throw new Error('context-mode v2 Codex hook template is missing')
    if (v2) {
      for (const [event, groups] of Object.entries(hooks)) {
        const remaining = groups.flatMap(group => {
          const handlers = (group.hooks || []).filter(h => !/context-mode/.test(h.command || ''))
          return handlers.length ? [{ ...group, hooks: handlers }] : []
        })
        if (JSON.stringify(remaining) !== JSON.stringify(groups)) { hooks[event] = remaining; changed = true }
      }
    }
    if (existsSync(templatePath)) {
      const template = readJSON(templatePath)
      for (const [event, entries] of Object.entries(template.hooks || {})) {
        for (const entry of entries) {
          const resolved = v2 ? { ...entry, hooks: entry.hooks.map(h => ({ ...h,
            command: `${JSON.stringify(process.execPath)} ${JSON.stringify(join(ctxPkgDir, 'hook.mjs'))} --agent codex`
          })) } : entry
          changed |= ensureCodexHook(hooks, event, resolved, v2 ? join(ctxPkgDir, 'hook.mjs') : 'context-mode hook codex', true)
        }
      }
    }
    backupIfNeeded(join(codexDir, 'config.toml'))
    const binary = execSync('which context-mode', { encoding: 'utf8' }).trim()
    const serverArgs = Number.parseInt(version, 10) >= 2 ? ['server', '--agent', 'codex'] : []
    execFileSync('codex', ['mcp', 'add', 'context-mode', '--', binary, ...serverArgs], {
      env: { ...process.env, CODEX_HOME: codexDir }, stdio: 'pipe',
    })
    ok('Codex    context-mode native MCP and hooks registered')
  }

  // Use RTK's native processor; remove only legacy managed handlers.
  if (hasCmd('rtk')) {
    const rtkBinary = resolveRtkBinary()
    for (const [event, groups] of Object.entries(hooks)) {
      const next = groups.flatMap(group => {
        const handlers = (group.hooks || []).filter(h => !/rtk_pre_tool_use\.py|\brtk["']?\s+hook\s+codex/.test(h.command || ''))
        return handlers.length ? [{ ...group, hooks: handlers }] : []
      })
      if (JSON.stringify(next) !== JSON.stringify(groups)) { hooks[event] = next; changed = true }
    }
    changed |= ensureCodexHook(hooks, 'PreToolUse', {
      matcher: '^Bash$', hooks: [{ type: 'command', command: `${shellQuote(rtkBinary)} hook codex`, timeout: 10 }],
    }, 'hook codex', true)
    const legacy = join(codexDir, 'hooks', 'rtk_pre_tool_use.py')
    if (existsSync(legacy)) {
      backupIfNeeded(legacy)
      cpSync(join(dirname(new URL(import.meta.url).pathname), '..', 'hooks', 'codex', 'rtk_pre_tool_use.py'), legacy)
    }
  }

  if (changed) writeJSON(hooksPath, config)

  // Upstream setup also migrates v1 state, trusts current hook hashes and
  // verifies MCP + hooks. Run after our merge so later syncs stay canonical.
  if (ctxPkgDir && Number.parseInt(readJSON(join(ctxPkgDir, 'package.json')).version, 10) >= 2) {
    detachContextCommandSkills(join(codexDir, 'skills'))
    execFileSync('context-mode', ['setup', '--yes', '--agents', 'codex'], {
      env: { ...process.env, CODEX_HOME: codexDir }, stdio: 'pipe', timeout: 120_000,
    })
    retireOrphanCodexMarketplace(codexDir)
  }

  if (hasCmd('rtk')) trustCodexRtk(codexDir)

  // Status message
  const hasHerdr = existsSync(herdrScript)
  if (hasHerdr) {
    ok(`Codex    hooks.json ${changed ? '(updated)' : '(up to date)'} — herdr active`)
  } else {
    ok(`Codex    hooks.json ${changed ? '(updated)' : '(up to date)'}`)
    warn('Codex    herdr-agent-state.sh not found — run "herdr setup codex" to activate')
  }
}

// ─── 4. OpenCode CLI ────────────────────────────────────────────────────────

function syncOpenCode() {
  const configPath = openCodeConfigPath()
  const config = readJSON(configPath) // Refuse malformed user config before writing anything.
  if (hasCmd('context-mode')) {
    const binary = execSync('which context-mode', { encoding: 'utf8' }).trim()
    config.mcp ||= {}
    config.mcp.servers ||= {}
    const version = ctxPkgDir && existsSync(join(ctxPkgDir, 'package.json'))
      ? readJSON(join(ctxPkgDir, 'package.json')).version : ''
    if (Number.parseInt(version, 10) >= 2 && existsSync(join(ctxPkgDir, 'server.mjs'))) {
      config.mcp.servers['context-mode'] = { type: 'local', command: [process.execPath, join(ctxPkgDir, 'server.mjs'), '--agent', 'opencode'], disabled: false }
      delete config.mcp['context-mode']
      const plugins = [...new Set([...(config.plugins || []), ...(config.plugin || [])])]
        .filter(p => typeof p !== 'string' || !/(^context-mode(?:@.*)?$|(?:^|\/)context-mode(?:\/)?$)/.test(p))
      config.plugins = [...plugins, ctxPkgDir]
      delete config.plugin
    } else {
      config.mcp.servers['context-mode'] = { type: 'local', command: [binary], enabled: true }
    }
    // Legacy context-mode plugins used a different API. Version 2 supports
    // OpenCode's plugin hooks; preserve an existing upstream installation.
    if (Number.parseInt(version, 10) < 2 || !version) for (const key of ['plugin', 'plugins']) {
      if (Array.isArray(config[key])) config[key] = config[key].filter(p => p !== 'context-mode')
    }
    writeJSON(configPath, config)
    if (Number.parseInt(version, 10) >= 2) {
      detachContextCommandSkills(join(dirname(configPath), 'skills'))
      execFileSync('context-mode', ['setup', '--yes', '--agents', 'opencode'], {
        stdio: 'pipe', timeout: 120_000,
      })
      // Upstream setup may write the v1 aliases. Normalize its final output,
      // retaining any unrelated settings it added during setup.
      const installed = readJSON(configPath)
      installed.plugins = [...new Set([...(installed.plugins || []), ...(installed.plugin || [])])]
        .filter(p => typeof p !== 'string' || !/(^context-mode(?:@.*)?$|(?:^|\/)context-mode(?:\/)?$)/.test(p))
      installed.plugins.push(ctxPkgDir)
      delete installed.plugin
      installed.mcp ||= {}
      installed.mcp.servers ||= {}
      installed.mcp.servers['context-mode'] = config.mcp.servers['context-mode']
      delete installed.mcp['context-mode']
      writeJSON(configPath, installed)
    }
    ok('OpenCode context-mode native MCP registered')
  }
  if (!hasCmd('rtk')) {
    info('OpenCode RTK skipped: rtk not found')
    return
  }
  const src = join(dirname(new URL(import.meta.url).pathname), '..', 'plugins', 'opencode', 'rtk.ts')
  const dst = join(dirname(configPath), 'plugins', 'rtk.ts')
  let stat
  try { stat = lstatSync(dst) } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
  if (stat && !stat.isSymbolicLink()) {
    if (stat.isFile() && readFileSync(dst, 'utf8') === readFileSync(src, 'utf8')) {
      ok('OpenCode RTK plugin up to date')
      return
    }
    throw new Error(`Refusing to replace an unmanaged OpenCode plugin: ${dst}`)
  }
  if (stat?.isSymbolicLink() && existsSync(dst) && realpathSync(dst) === realpathSync(src)) {
    ok('OpenCode RTK plugin up to date')
    return
  }
  if (!safeSymlink(src, dst)) throw new Error(`Could not install OpenCode RTK plugin: ${dst}`)
  ok('OpenCode RTK plugin installed through native discovery')
}

// ─── Main ───────────────────────────────────────────────────────────────────

console.log('\n🔗 Syncing hooks (context-mode + herdr)...\n')

const needsGlobalContextMode = !process.env.SKIP_CODEX || !process.env.SKIP_OPENCODE
const HAS_CTX = hasCmd('context-mode')
const ctxPkgDir = needsGlobalContextMode ? findContextModePkg() : null
repairRtkNodeCollision()

if (needsGlobalContextMode) {
  if (!HAS_CTX) {
    warn('context-mode not installed — Codex/OpenCode context-mode hooks will be skipped')
    info('Install: npm install -g context-mode')
  } else if (ctxPkgDir) {
    info(`context-mode package: ${ctxPkgDir}`)
  } else {
    warn('context-mode binary found but npm package dir not located')
    info('Rules/skills symlinks will be skipped; hooks will still be configured')
  }
}

if (!process.env.SKIP_AGY) { try { syncAgy() }     catch (e) { err(`AGY: ${e.message}`) } } else { info('AGY      hooks → skipped') }
if (!process.env.SKIP_CODEX) { try { syncCodex(ctxPkgDir) }            catch (e) { err(`Codex: ${e.message}`) } } else { info('Codex    hooks → skipped') }
if (!process.env.SKIP_OPENCODE) { try { syncOpenCode() }         catch (e) { err(`OpenCode: ${e.message}`) } } else { info('OpenCode hooks → skipped') }

if (!process.exitCode && !process.env.SKIP_OPENCODE && process.argv.includes('--reload-opencode')) {
  try {
    execFileSync('opencode', ['reload'], { stdio: 'pipe', timeout: 30_000 })
    ok('OpenCode running service configuration reloaded')
  } catch (e) { err(`OpenCode reload: ${e.message}`) }
}

console.log(process.exitCode ? '\nHooks sync failed; inspect the errors above.\n' : '\n✨ Hooks sync complete.\n')
