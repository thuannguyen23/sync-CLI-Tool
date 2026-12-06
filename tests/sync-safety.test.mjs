import assert from 'node:assert/strict';
import { copyFileSync, symlinkSync, lstatSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

const repo = new URL('..', import.meta.url).pathname;
const agents = ['AGY', 'CODEX', 'OPENCODE'];
function fixture(t, selected = []) {
  const home = mkdtempSync(join(tmpdir(), 'sync-safety-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const profile = join(home, 'codex account');
  const bin = join(home, 'bin');
  mkdirSync(profile, { recursive: true });
  mkdirSync(bin);
  const env = { ...process.env, HOME: home, CODEX_HOME: profile,
    XDG_CONFIG_HOME: join(home, '.config'), XDG_CACHE_HOME: join(home, 'cache'),
    XDG_DATA_HOME: join(home, 'data'), XDG_STATE_HOME: join(home, 'state'),
    PATH: `${bin}:${process.env.PATH}` };
  for (const agent of agents) {
    if (selected.includes(agent)) delete env[`SKIP_${agent}`];
    else env[`SKIP_${agent}`] = '1';
  }
  function write(path, contents) {
    mkdirSync(join(path, '..'), { recursive: true });
    writeFileSync(path, typeof contents === 'string' ? contents : JSON.stringify(contents));
  }
  function run(name, args = []) {
    return spawnSync(process.execPath, [join(repo, 'scripts', name), ...args], {
      cwd: repo, env, encoding: 'utf8', timeout: 15_000,
    });
  }
  write(join(home, '.agents/mcp/servers.json'), { servers: { audit: { command: ['/bin/true'] } } });
  write(join(home, '.agents/secrets.env'), 'MCP_ENABLED_SERVERS=audit\n');
  return { home, profile, bin, env, write, run };
}

// A fake CLI is needed only at the external Codex boundary. Assertions inspect
// the produced config and preservation of user content, not a mock call count.
function codexBinary(f) {
  const path = join(f.bin, 'codex');
  writeFileSync(path, `#!${process.execPath}
const fs = require('node:fs'), path = require('node:path');
const file = path.join(process.env.CODEX_HOME, 'config.toml');
const args = process.argv.slice(2);
let text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
if (args[1] === 'list') { console.log('Name Command\\npersonal /bin/true'); process.exit(0); }
if (args[1] === 'remove') { text = ''; }
if (args[1] === 'add') {
  text += '\\n[mcp_servers.' + args[2] + ']\\nurl = "https://example.invalid/mcp"\\n';
}


fs.writeFileSync(file, text);
`, { mode: 0o755 });
}

function codexMarketplaceFixture(t, { source = 'https://github.com/mksglu/context-mode.git', cachedPlugin = false } = {}) {
  const f = fixture(t, ['CODEX']);
  const pkg = join(f.home, 'npm/context-mode');
  const config = join(f.profile, 'config.toml');
  f.write(join(pkg, 'package.json'), { version: '2.1.10' });
  f.write(join(pkg, 'hooks/codex.json'), { hooks: {} });
  f.write(join(f.bin, 'npm'), '#!/bin/sh\necho "' + join(f.home, 'npm') + '"\n');
  f.write(join(f.bin, 'context-mode'), '#!/bin/sh\nexit 0\n');
  f.write(join(f.bin, 'rtk'), '#!/bin/sh\necho "rtk 1.2.0"\n');
  const original = '# personal settings\nmodel = "personal-model"\n\n' +
    '[mcp_servers.context-mode]\ncommand = "/fixture/context-mode"\n\n' +
    '[mcp_servers.personal]\ncommand = "/fixture/personal"\n\n' +
    '[marketplaces.context-mode]\nsource_type = "git"\nsource = ' + JSON.stringify(source) + '\n';
  f.write(config, original);
  if (cachedPlugin) f.write(join(f.profile, 'plugins/cache/context-mode/context-mode/1.0/plugin.json'), '{"name":"context-mode"}');
  f.write(join(f.bin, 'codex'), `#!${process.execPath}
const fs=require('node:fs'),path=require('node:path');
const file=path.join(process.env.CODEX_HOME,'config.toml'),args=process.argv.slice(2);
if(args[0]==='plugin' && args[1]==='marketplace') {
  if(args[2]==='list') console.log(JSON.stringify({marketplaces:[{name:'context-mode',marketplaceSource:{sourceType:'git',source:${JSON.stringify(source)}}}]}));
  else if(args[2]==='remove') fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace(/\\n\\[marketplaces\\.context-mode\\][^]*?(?=\\n\\[|$)/,''));
  else process.exit(2);
}
`);
  for (const name of ['npm', 'codex', 'context-mode', 'rtk']) {
    assert.equal(spawnSync('chmod', ['+x', join(f.bin, name)]).status, 0);
  }
  return { ...f, config, original };
}

test('Codex native sync retires an orphan official context-mode marketplace and preserves direct MCP/settings', t => {
  const f = codexMarketplaceFixture(t);
  for (let i = 0; i < 2; i++) {
    const result = f.run('sync-hooks.mjs');
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const text = readFileSync(f.config, 'utf8');
    assert.doesNotMatch(text, /\[marketplaces\.context-mode\]/);
    assert.match(text, /model = "personal-model"/);
    assert.match(text, /\[mcp_servers\.context-mode\]/);
    assert.match(text, /\[mcp_servers\.personal\]/);
  }
  assert.equal(readFileSync(f.config + '.bak', 'utf8'), f.original);
});

test('Codex native sync preserves a context-mode marketplace used by a cached plugin', t => {
  const f = codexMarketplaceFixture(t, { cachedPlugin: true });
  const result = f.run('sync-hooks.mjs');
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(readFileSync(f.config, 'utf8'), /\[marketplaces\.context-mode\]/);
  assert.ok(existsSync(join(f.profile, 'plugins/cache/context-mode/context-mode/1.0/plugin.json')));
});

test('Codex native sync preserves a custom marketplace named context-mode', t => {
  const f = codexMarketplaceFixture(t, { source: 'https://example.invalid/personal.git' });
  const result = f.run('sync-hooks.mjs');
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(readFileSync(f.config, 'utf8'), /source = "https:\/\/example.invalid\/personal.git"/);
});


test('OpenCode model selection is explicit and survives later syncs without duplicate plugin keys', t => {
  const f = fixture(t, ['OPENCODE']);
  const file = join(f.home, '.config/opencode/opencode.json');
  const provider = { personal: { options: { baseURL: 'http://127.0.0.1:1234' } } };
  f.write(file, { model: 'personal/original', provider, plugin: ['personal-plugin'], plugins: ['personal-plugin'] });
  f.env.SYNC_OPENCODE_MODEL = 'opencode/deepseek-v4.1-flash-free';
  assert.equal(f.run('sync-mcp.mjs').status, 0);
  delete f.env.SYNC_OPENCODE_MODEL;
  assert.equal(f.run('sync-mcp.mjs').status, 0);
  const result = JSON.parse(readFileSync(file));
  assert.equal(result.model, 'opencode/deepseek-v4.1-flash-free');
  assert.deepEqual(result.provider, provider);
  assert.deepEqual(result.plugins, ['personal-plugin']);
  assert.equal(Object.hasOwn(result, 'plugin'), false);
});

test('OpenCode rejects an invalid explicit model without replacing the config', t => {
  const f = fixture(t, ['OPENCODE']);
  const file = join(f.home, '.config/opencode/opencode.json');
  f.write(file, { model: 'personal/original' });
  const before = readFileSync(file, 'utf8');
  f.env.SYNC_OPENCODE_MODEL = 'invalid model';
  assert.notEqual(f.run('sync-mcp.mjs').status, 0);
  assert.equal(readFileSync(file, 'utf8'), before);
});

test('OpenCode canonicalizes upstream setup output on every hook sync', t => {
  const f = fixture(t, ['OPENCODE']);
  const pkg = join(f.home, 'npm/context-mode');
  const file = join(f.home, '.config/opencode/opencode.json');
  f.write(join(pkg, 'package.json'), { version: '2.1.10' });
  f.write(join(pkg, 'server.mjs'), '');
  f.write(join(f.bin, 'npm'), '#!/bin/sh\necho "' + join(f.home, 'npm') + '"\n');
  f.write(join(f.bin, 'context-mode'), `#!${process.execPath}
const fs=require('node:fs'),path=require('node:path');
const file=path.join(process.env.HOME,'.config/opencode/opencode.json');
const d=JSON.parse(fs.readFileSync(file));
d.plugin=[...(d.plugin||[]),${JSON.stringify(pkg)}];
d.mcp['context-mode']={type:'local',command:['legacy'],enabled:true};
fs.writeFileSync(file,JSON.stringify(d));
`);
  spawnSync('chmod', ['+x', join(f.bin, 'npm'), join(f.bin, 'context-mode')]);
  f.write(file, { model: 'personal/model', custom: true, plugins: ['personal'], mcp: { servers: { personal: { command: ['true'] } } } });
  for (let i = 0; i < 2; i++) {
    const r = f.run('sync-hooks.mjs');
    assert.equal(r.status, 0, r.stderr);
    const d = JSON.parse(readFileSync(file));
    assert.equal(d.model, 'personal/model');
    assert.equal(d.custom, true);
    assert.deepEqual(d.plugins, ['personal', pkg]);
    assert.equal(Object.hasOwn(d, 'plugin'), false);
    assert.equal(Object.hasOwn(d.mcp, 'context-mode'), false);
    assert.deepEqual(d.mcp.servers.personal.command, ['true']);
    assert.ok(d.mcp.servers['context-mode'].command.includes(join(pkg, 'server.mjs')));
  }
});
test('Codex preserves personal MCP servers and writes headers into CODEX_HOME', t => {
  const f = fixture(t, ['CODEX']);
  codexBinary(f);
  const config = join(f.profile, 'config.toml');
  const personal = '[mcp_servers.personal]\ncommand = "/bin/true"\n';
  f.write(config, personal);
  const fallback = join(f.home, '.codex/config.toml');
  f.write(fallback, '# do not change this profile\n');
  f.write(join(f.home, '.agents/mcp/servers.json'), { servers: {
    audit: { url: 'https://example.invalid/mcp', headers: { 'X-Audit': 'fixture-$&' } },
  } });
  const result = f.run('sync-mcp.mjs');
  assert.equal(result.status, 0, result.stderr);
  assert.ok(readFileSync(config, 'utf8').includes(personal));
  assert.match(readFileSync(config, 'utf8'), /"X-Audit" = "fixture-\$&"/);
  assert.equal(readFileSync(fallback, 'utf8'), '# do not change this profile\n');
  assert.equal(readFileSync(config + '.bak', 'utf8'), personal);
});

test('AGY merges personal MCP servers and preserves unrelated settings', t => {
  const f = fixture(t, ['AGY']);
  const config = join(f.home, '.gemini/config/mcp_config.json');
  f.write(config, { custom: 'keep', mcpServers: { personal: { command: '/bin/true' } } });
  const result = f.run('sync-mcp.mjs');
  assert.equal(result.status, 0, result.stderr);
  const after = JSON.parse(readFileSync(config, 'utf8'));
  assert.equal(after.custom, 'keep');
  assert.equal(after.mcpServers.personal.command, '/bin/true');
  assert.equal(after.mcpServers.audit.command, '/bin/true');
});

test('MCP sync does not write host configs without an explicit secrets.env selection', t => {
  const f = fixture(t, agents);
  rmSync(join(f.home, '.agents/secrets.env'));
  f.env.MCP_ENABLED_SERVERS = 'audit';
  const result = f.run('sync-mcp.mjs');
  assert.equal(result.status, 0, result.stderr);
  for (const path of ['.gemini/config/mcp_config.json', '.config/opencode/opencode.json']) {
    assert.equal(existsSync(join(f.home, path)), false, path);
  }
  assert.equal(existsSync(join(f.profile, 'config.toml')), false);
});

test('MCP sync registers only selected servers with all placeholders resolved', t => {
  const f = fixture(t, ['AGY', 'OPENCODE']);
  f.write(join(f.home, '.agents/mcp/servers.json'), { servers: {
    ready: { command: ['${MCP_FIXTURE_COMMAND}', '${MCP_FIXTURE_ARG}'] },
    unselected: { command: ['/bin/true'] },
    disabled: { command: ['/bin/true'], disabled: true },
    missing: { url: 'https://example.invalid/mcp', headers: { Authorization: '${MCP_FIXTURE_REQUIRED_HEADER}' } },
  } });
  f.write(join(f.home, '.agents/secrets.env'), 'MCP_ENABLED_SERVERS=ready, missing, disabled\nMCP_FIXTURE_COMMAND=/bin/true\nMCP_FIXTURE_ARG=fixture-arg\nMCP_FIXTURE_REQUIRED_HEADER=""\n');
  const result = f.run('sync-mcp.mjs');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /MCP_FIXTURE_REQUIRED_HEADER/);
  const agy = JSON.parse(readFileSync(join(f.home, '.gemini/config/mcp_config.json')));
  const openCode = JSON.parse(readFileSync(join(f.home, '.config/opencode/opencode.json')));
  assert.deepEqual(Object.keys(agy.mcpServers), ['ready']);
  assert.equal(agy.mcpServers.ready.command, '/bin/true');
  assert.deepEqual(agy.mcpServers.ready.args, ['fixture-arg']);
  assert.deepEqual(Object.keys(openCode.mcp.servers), ['ready']);
  assert.deepEqual(openCode.mcp.servers.ready.command, ['/bin/true', 'fixture-arg']);
});

test('MCP sync refuses unknown selections before writing host configs', t => {
  const f = fixture(t, ['AGY']);
  f.write(join(f.home, '.agents/secrets.env'), 'MCP_ENABLED_SERVERS=audit, typo\n');
  const result = f.run('sync-mcp.mjs');
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /MCP_ENABLED_SERVERS contains a name outside the catalog/);
  assert.equal(existsSync(join(f.home, '.gemini/config/mcp_config.json')), false);
});

test('MCP sync leaves an existing registration intact when it is removed from the selection', t => {
  const f = fixture(t, ['AGY']);
  const path = join(f.home, '.gemini/config/mcp_config.json');
  const previous = '{"mcpServers":{"audit":{"command":"personal-audit"}}}\n';
  f.write(path, previous);
  f.write(join(f.home, '.agents/secrets.env'), 'MCP_ENABLED_SERVERS=\n');
  const result = f.run('sync-mcp.mjs');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(path, 'utf8'), previous);
  assert.equal(existsSync(path + '.bak'), false);
});

test('optional MCP is registered only after its required credential is filled', t => {
  const f=fixture(t,['AGY']);delete f.env.MCP_FIXTURE_TOKEN;
  f.write(join(f.home,'.agents/mcp/servers.json'),{servers:{optional:{command:['/bin/true'],env:{TOKEN:'${MCP_FIXTURE_TOKEN}'},requiredSecrets:['MCP_FIXTURE_TOKEN']}}});
  const secrets=join(f.home,'.agents/secrets.env'), config=join(f.home,'.gemini/config/mcp_config.json');
  f.write(secrets,'MCP_ENABLED_SERVERS=optional\nMCP_FIXTURE_TOKEN=""\n');let r=f.run('sync-mcp.mjs');assert.equal(r.status,0,r.stderr);
  assert.equal(existsSync(config),false);
  f.write(secrets,'MCP_ENABLED_SERVERS=optional\nMCP_FIXTURE_TOKEN="fixture"\n');r=f.run('sync-mcp.mjs');assert.equal(r.status,0,r.stderr);
  assert.equal(JSON.parse(readFileSync(config)).mcpServers.optional.env.TOKEN,'fixture');
  const before=readFileSync(config,'utf8');f.write(secrets,'MCP_ENABLED_SERVERS=optional\nMCP_FIXTURE_TOKEN=\n');r=f.run('sync-mcp.mjs');
  assert.notEqual(r.status,0);assert.match(r.stderr,/existing.*optional/i);assert.equal(readFileSync(config,'utf8'),before);
});

test('OpenCode detects a stale optional MCP at root alongside nested servers', t => {
  const f=fixture(t,['OPENCODE']); delete f.env.MCP_FIXTURE_TOKEN;
  f.write(join(f.home,'.agents/mcp/servers.json'),{servers:{optional:{command:['/bin/true'],requiredSecrets:['MCP_FIXTURE_TOKEN']}}});
  f.write(join(f.home,'.agents/secrets.env'),'MCP_ENABLED_SERVERS=optional\n');
  const config=join(f.home,'.config/opencode/opencode.json');
  f.write(config,{mcp:{servers:{},optional:{type:'local',command:['old']}}});
  const before=readFileSync(config,'utf8'),r=f.run('sync-mcp.mjs');
  assert.notEqual(r.status,0); assert.equal(readFileSync(config,'utf8'),before);
});

test('OpenCode refuses malformed config without changing it or its backup', t => {
  const f = fixture(t, ['OPENCODE']);
  const config = join(f.home, '.config/opencode/opencode.json');
  const original = '{"provider":{"keep":{}},"broken":}';
  f.write(config, original);
  f.write(config + '.bak', 'original backup');
  const result = f.run('sync-mcp.mjs');
  assert.notEqual(result.status, 0);
  assert.equal(readFileSync(config, 'utf8'), original);
  assert.equal(readFileSync(config + '.bak', 'utf8'), 'original backup');
  assert.doesNotMatch(result.stdout, /MCP sync complete/);
});

test('OpenCode preserves JSONC strings, settings, personal servers, and the first backup', t => {
  const f = fixture(t, ['OPENCODE']);
  const config = join(f.home, '.config/opencode/opencode.jsonc');
  const original = '{\n// user settings\n"model":"keep", "note":"https://example.invalid/*literal*/", "mcp":{"servers":{"personal":{"type":"local","command":["true"]}}},\n}';
  f.write(config, original);
  for (let i = 0; i < 2; i++) {
    const result = f.run('sync-mcp.mjs');
    assert.equal(result.status, 0, result.stderr);
  }
  const after = JSON.parse(readFileSync(config, 'utf8'));
  assert.equal(after.model, 'keep');
  assert.equal(after.note, 'https://example.invalid/*literal*/');
  assert.ok(after.mcp.servers.personal);
  assert.ok(after.mcp.servers.audit);
  assert.equal(readFileSync(config + '.bak', 'utf8'), original);
  assert.equal(existsSync(join(f.home, '.config/opencode/opencode.json')), false);
});

test('OpenCode MCP sync preserves plugins from both supported plugin arrays', t => {
  const f=fixture(t,['OPENCODE']);const config=join(f.home,'.config/opencode/opencode.json');
  f.write(config,{plugin:['/fixture/context-mode'],plugins:[],mcp:{'context-mode':{type:'local',command:['/fixture/context-mode']},servers:{}}});
  const r=f.run('sync-mcp.mjs');assert.equal(r.status,0,r.stderr);
  const d=JSON.parse(readFileSync(config));assert.equal(Object.hasOwn(d,'plugin'),false);assert.ok(d.plugins.includes('/fixture/context-mode'));
  assert.deepEqual(d.mcp['context-mode'].command,['/fixture/context-mode']);
});

test('rules respect opt-out without creating agent configuration', t => {
  const f = fixture(t);
  const result = f.run('sync-rules.mjs');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(existsSync(join(f.home, '.codex')), false);
  assert.equal(existsSync(join(f.profile, 'AGENTS.md')), false);
  assert.equal(existsSync(join(f.home, '.gemini')), false);
  assert.equal(existsSync(join(f.home, '.config/opencode')), false);
});

test('rules preserve a personal backup and populate the active Codex profile', t => {
  const f = fixture(t, ['CODEX']);
  const config = join(f.profile, 'AGENTS.md');
  f.write(config, 'personal rules\n');
  for (let i = 0; i < 2; i++) assert.equal(f.run('sync-rules.mjs').status, 0);
  assert.equal(readFileSync(config + '.bak', 'utf8'), 'personal rules\n');
  assert.equal(realpathSync(config), realpathSync(join(repo, 'rules/AGENTS.md')));
});

test('skills respect opt-out without creating agent directories', t => {
  const f = fixture(t);
  const result = f.run('sync-skills.mjs');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(existsSync(join(f.profile, 'skills')), false);
  assert.equal(existsSync(join(f.home, '.codex')), false);
  assert.equal(existsSync(join(f.home, '.gemini')), false);
});

test('a failed Codex hook install exits nonzero and does not report completion', t => {
  const f = fixture(t, ['CODEX']);
  f.env.CODEX_HOME = join(f.home, 'profile-is-a-file');
  f.write(f.env.CODEX_HOME, 'keep');
  writeFileSync(join(f.bin, 'rtk'), '#!/bin/sh\n[ "$1" = --version ] && echo "rtk 1.2.0"\nexit 0\n', { mode: 0o755 });
  writeFileSync(join(f.bin, 'npm'), '#!/bin/sh\nexit 1\n', { mode: 0o755 });
  const result = f.run('sync-hooks.mjs');
  assert.notEqual(result.status, 0);
  assert.doesNotMatch(result.stdout, /Hooks sync complete/);
  assert.equal(readFileSync(f.env.CODEX_HOME, 'utf8'), 'keep');
});

test('OpenCode V2 RTK callback rewrites event.input and ignores other tools',
  { skip: Number(process.versions.node.split('.')[0]) < 22 }, t => {
  const f = fixture(t);
  const entry = join(f.home, 'rtk.ts');
  copyFileSync(join(repo, 'plugins/opencode/rtk.ts'), entry);
  writeFileSync(join(f.bin, 'rtk'), "#!/bin/sh\n[ \"$3\" = --help ] && exit 0\nprintf '{\"command\":\"rtk git status --short\"}\\n'\n", { mode: 0o755 });
  const script = `import plugin from ${JSON.stringify(pathToFileURL(entry).href)};
    let before;
    await plugin.setup({tool:{hook:async (_name, fn) => {before = fn}}});
    const shell = {tool:'shell',input:{command:'git status --short'}};
    const read = {tool:'read',input:{command:'git status --short'}};
    await before(shell); await before(read);
    console.log(JSON.stringify({shell:shell.input.command,read:read.input.command}));`;
  const result = spawnSync(process.execPath, ['--experimental-strip-types', '--input-type=module', '-e', script], {
    env: f.env, cwd: f.home, encoding: 'utf8', timeout: 10_000,
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), {
    shell: 'rtk git status --short', read: 'git status --short',
  });
});

test('OpenCode RTK preserves a native no-rewrite permission decision', t => {
  const f=fixture(t); const entry=join(f.home,'rtk.ts');copyFileSync(join(repo,'plugins/opencode/rtk.ts'),entry);
  f.write(join(f.bin,'rtk'),'#!/bin/sh\nif [ "$1 $2" = "hook opencode" ]; then printf "{}\\n"; else printf "rtk git status\\n"; fi\n');
  spawnSync('chmod',['+x',join(f.bin,'rtk')]);
  const script=`import plugin from ${JSON.stringify(pathToFileURL(entry).href)};let cb;await plugin.setup({tool:{hook:async(_,fn)=>{cb=fn}}});let e={tool:'shell',agent:'restricted',input:{command:'git status'}};await cb(e);console.log(e.input.command);`;
  const r=spawnSync(process.execPath,['--experimental-strip-types','--input-type=module','-e',script],{env:f.env,cwd:f.home,encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);assert.equal(r.stdout.trim(),'git status');
});

test('AGY deploys antigravity-plugin-context-mode without requiring global context-mode', t => {
  const f = fixture(t, ['AGY']);
  agyPluginFixture(f);
  mkdirSync(join(f.home, '.agents/skills'), { recursive: true });
  writeFileSync(join(f.bin, 'rtk'), '#!/bin/sh\n[ "$1" = --version ] && echo "rtk 1.2.0"\nexit 0\n', { mode: 0o755 });
  // Ensure global mksglu/context-mode is absent.
  writeFileSync(join(f.bin, 'npm'), '#!/bin/sh\nexit 1\n', { mode: 0o755 });
  for (let i = 0; i < 2; i++) {
    const result = f.run('sync-hooks.mjs');
    assert.equal(result.status, 0, result.stderr);
  }
  const installed = join(f.home, '.gemini/config/plugins/context-mode');
  const after = JSON.parse(readFileSync(join(installed, 'hooks.json'), 'utf8'));
  assert.match(after['context-mode'].PreToolUse[0].hooks[0].command, /hooks\/pre-tool-use\.js/);
  assert.equal(after['context-mode'].PreToolUse[0].matcher, 'run_command|read_file|view_file');
  assert.equal(existsSync(join(installed, 'rules/AGENTS.md')), true);
  assert.equal(existsSync(join(installed, 'rules/context-mode.md')), false);
});


test('Codex installs native context-mode hooks and MCP without a marketplace plugin', t => {
  const f = fixture(t, ['CODEX']);
  codexBinary(f);
  const pkg = join(f.home, 'npm/context-mode');
  f.write(join(pkg, 'configs/codex/hooks.json'), { hooks: { SessionStart: [{ hooks: [{ type: 'command', command: 'context-mode hook codex sessionstart' }] }] } });
  f.write(join(f.bin, 'npm'), '#!/bin/sh\necho "' + join(f.home, 'npm') + '"\n');
  f.write(join(f.bin, 'context-mode'), '#!/bin/sh\nexit 0\n');
  spawnSync('chmod', ['+x', join(f.bin, 'npm'), join(f.bin, 'context-mode')]);
  const hooks = join(f.profile, 'hooks.json');
  f.write(hooks, { hooks: { SessionStart: [{ hooks: [{ type: 'command', command: 'personal-hook' }] }] } });
  const config = join(f.profile, 'config.toml');
  f.write(config, '[marketplaces.context-mode]\nsource = "keep"\n');
  const result = f.run('sync-hooks.mjs');
  assert.equal(result.status, 0, result.stderr);
  const actual = JSON.parse(readFileSync(hooks));
  assert.ok(actual.hooks.SessionStart.some(g => g.hooks.some(h => h.command === 'personal-hook')));
  assert.ok(actual.hooks.SessionStart.some(g => g.hooks.some(h => h.command.includes('context-mode hook codex sessionstart'))));
  assert.match(readFileSync(config, 'utf8'), /mcp_servers.context-mode/);
});

test('OpenCode registers native context-mode MCP while preserving personal configuration', t => {
  const f = fixture(t, ['OPENCODE']);
  f.write(join(f.bin, 'npm'), '#!/bin/sh\necho "' + join(f.home, 'npm') + '"\n');
  f.write(join(f.bin, 'context-mode'), '#!/bin/sh\nexit 0\n');
  spawnSync('chmod', ['+x', join(f.bin, 'npm'), join(f.bin, 'context-mode')]);
  const config = join(f.home, '.config/opencode/opencode.json');
  f.write(config, { model: 'keep', mcp: { servers: { personal: { type: 'local', command: ['true'] } } } });
  const result = f.run('sync-hooks.mjs');
  assert.equal(result.status, 0, result.stderr);
  const actual = JSON.parse(readFileSync(config));
  assert.equal(actual.model, 'keep');
  assert.deepEqual(actual.mcp.servers.personal.command, ['true']);
  assert.deepEqual(actual.mcp.servers['context-mode'].command, [join(f.bin, 'context-mode')]);
});

test('OpenCode migrates context-mode v2 into native servers and current plugin', t => {
  const f = fixture(t, ['OPENCODE']);
  const pkg = join(f.home, 'npm/context-mode');
  f.write(join(pkg, 'package.json'), {version:'2.1.5'}); f.write(join(pkg,'server.mjs'),'');
  f.write(join(f.bin, 'npm'), '#!/bin/sh\necho "' + join(f.home, 'npm') + '"\n');
  f.write(join(f.bin, 'context-mode'), '#!/bin/sh\nexit 0\n');
  spawnSync('chmod', ['+x', join(f.bin, 'npm'), join(f.bin, 'context-mode')]);
  const config = join(f.home, '.config/opencode/opencode.json');
  f.write(config, {plugin:['/old/node_modules/context-mode','personal-plugin'],mcp:{'context-mode':{command:['stale']},servers:{'context-mode':{type:'local',command:['old']}}}});
  const result = f.run('sync-hooks.mjs'); assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(readFileSync(config)).mcp.servers['context-mode'].command,[process.execPath,join(pkg,'server.mjs'),'--agent','opencode']);
  assert.equal(JSON.parse(readFileSync(config)).mcp['context-mode'],undefined);
  assert.deepEqual(JSON.parse(readFileSync(config)).plugins,['personal-plugin',pkg]);
  const first=readFileSync(config,'utf8'); assert.equal(f.run('sync-hooks.mjs').status,0); assert.equal(readFileSync(config,'utf8'),first);
  f.write(join(f.bin,'opencode'),'#!/bin/sh\n[ "$1" = reload ] || exit 3\nprintf reloaded > "$HOME/opencode-reloaded"\n');
  spawnSync('chmod',['+x',join(f.bin,'opencode')]);
  const reload=f.run('sync-hooks.mjs',['--reload-opencode']); assert.equal(reload.status,0,reload.stderr);
  assert.equal(readFileSync(join(f.home,'opencode-reloaded'),'utf8'),'reloaded');
});

function agyPluginFixture(f, version = '2.0.1') {
  const pkg = join(f.home, '.local/share/sync-cli-tool/context-mode-agy/node_modules/antigravity-plugin-context-mode');
  f.write(join(pkg, 'package.json'), { name: 'antigravity-plugin-context-mode', version });
  f.write(join(pkg, 'plugin.json'), { name: 'context-mode', version });
  f.write(join(pkg, 'hooks.json'), {
    'context-mode': {
      PreToolUse: [{ matcher: 'run_command|read_file|view_file', hooks: [{ type: 'command', command: 'node ./hooks/pre-tool-use.js', timeout: 15 }] }],
      SessionStart: [{ type: 'command', command: 'node ./hooks/session-start.js', timeout: 10 }],
      PreInvocation: [{ type: 'command', command: 'node ./hooks/pre-invocation.js', timeout: 10 }],
    },
  });
  f.write(join(pkg, 'mcp_config.json'), { mcpServers: { ctx: { command: 'node', args: ['./server.js'] } } });
  f.write(join(pkg, 'sidecars/dashboard/sidecar.json'), { command: 'node', args: ['server.mjs'] });
  f.write(join(pkg, 'server.js'), '// server\n');
  f.write(join(pkg, 'hooks/pre-tool-use.js'), '// pre\n');
  f.write(join(pkg, 'hooks/session-start.js'), '// start\n');
  f.write(join(pkg, 'hooks/pre-invocation.js'), '// invoc\n');
  f.write(join(pkg, 'rules/AGENTS.md'), '# Context Mode Behavioral Standards\n');
  f.write(join(pkg, 'skills/context-mode/SKILL.md'), '# Skill\n');
  return pkg;
}

test('AGY deploys antigravity-plugin-context-mode, retires legacy v1 artifacts, and retains unrelated MCP entries', t => {
  const f = fixture(t, ['AGY']);
  agyPluginFixture(f);
  f.write(join(f.bin, 'agy'), '#!/bin/sh\nexit 0\n');
  spawnSync('chmod', ['+x', join(f.bin, 'agy')]);
  const config = join(f.home, '.gemini/antigravity-cli/mcp_config.json');
  f.write(config, {
    mcpServers: {
      'context-mode': { command: '/old/context-mode-agy/node_modules/.bin/context-mode' },
      personal: { command: 'other' },
      'custom-other': { command: '/usr/local/bin/other' },
    },
  });
  const stalePlugin = join(f.home, '.gemini/antigravity-cli/plugins/context-mode');
  f.write(join(stalePlugin, 'rules/context-mode.md'), '# old v1 rule\n');
  f.write(join(stalePlugin, 'hooks/hooks.json'), { hooks: {} });

  for (let round = 0; round < 2; round++) {
    const r = f.run('sync-hooks.mjs');
    assert.equal(r.status, 0, r.stderr);
  }
  const d = JSON.parse(readFileSync(config, 'utf8'));
  assert.equal(Object.hasOwn(d.mcpServers, 'context-mode'), false);
  assert.equal(d.mcpServers.ctx.command, process.execPath);
  assert.deepEqual(d.mcpServers.ctx.args, [join(stalePlugin, 'server.js')]);
  assert.match(d.mcpServers.ctx.env.CONTEXT_MODE_DB_PATH, /context-mode-agy-data\/context\.db$/);
  assert.equal(d.mcpServers.personal.command, 'other');
  assert.equal(d.mcpServers['custom-other'].command, '/usr/local/bin/other');
  const hook = JSON.parse(readFileSync(join(stalePlugin, 'hooks.json'), 'utf8'));
  assert.match(hook['context-mode'].PreToolUse[0].hooks[0].command, /CONTEXT_MODE_DB_PATH=/);
  assert.match(hook['context-mode'].PreToolUse[0].hooks[0].command, /hooks\/pre-tool-use\.js/);
  assert.match(hook['context-mode'].SessionStart[0].command, /hooks\/session-start\.js/);
  assert.equal(existsSync(join(stalePlugin, 'rules/context-mode.md')), false);
  assert.equal(existsSync(join(stalePlugin, 'hooks/hooks.json')), false);
  const sidecar = JSON.parse(readFileSync(join(stalePlugin, 'sidecars/dashboard/sidecar.json'), 'utf8'));
  assert.equal(sidecar.command, process.execPath);
  assert.deepEqual(sidecar.args, [join(stalePlugin, 'sidecars/dashboard/server.mjs')]);
  assert.ok(existsSync(join(f.home, '.gemini/antigravity-ide/plugins/context-mode/plugin.json')));
  assert.equal(JSON.parse(readFileSync(join(f.home, '.gemini/antigravity/mcp_config.json'), 'utf8')).mcpServers.ctx.args[0], join(f.home, '.gemini/config/plugins/context-mode/server.js'));
});

test('AGY does not inject global mksglu context-mode v2 when antigravity-plugin-context-mode is absent', t => {
  const f = fixture(t, ['AGY']); const pkg=join(f.home,'npm/context-mode');
  f.write(join(pkg,'package.json'),{version:'2.1.5'});
  f.write(join(f.bin,'npm'),'#!/bin/sh\necho "'+join(f.home,'npm')+'"\n');
  f.write(join(f.bin,'context-mode'),'#!/bin/sh\nexit 0\n');
  spawnSync('chmod',['+x',join(f.bin,'npm'),join(f.bin,'context-mode')]);
  const config=join(f.home,'.gemini/antigravity-cli/mcp_config.json');
  f.write(config,{mcpServers:{personal:{command:'other'}}});
  const r=f.run('sync-hooks.mjs');assert.equal(r.status,0,r.stderr);
  assert.match(r.stdout,/antigravity-plugin-context-mode not installed/);
  const d=JSON.parse(readFileSync(config));assert.equal(d.mcpServers['context-mode'],undefined);assert.equal(d.mcpServers.ctx,undefined);assert.equal(d.mcpServers.personal.command,'other');
});

test('Codex never exposes resolved credentials in CLI arguments', t => {
  const f=fixture(t,['CODEX']),token='fixture-secret-DoNotExpose';
  f.write(join(f.home,'.agents/mcp/servers.json'),{servers:{private:{command:['true'],env:{TOKEN:'${PRIVATE_SYNC_FIXTURE}'}}}});
  f.write(join(f.home,'.agents/secrets.env'),'MCP_ENABLED_SERVERS=private\nPRIVATE_SYNC_FIXTURE="'+token+'"\n');
  f.write(join(f.bin,'codex'),`#!${process.execPath}\nconst fs=require('fs');const args=process.argv.slice(2);fs.appendFileSync(process.env.HOME+'/argv.jsonl',JSON.stringify(args)+'\\n');if(args[1]==='add'){let env='';for(let i=0;i<args.length;i++){if(args[i]==='--env'){const [k,...v]=args[++i].split('=');env+=k+' = '+JSON.stringify(v.join('='))+'\\n';}}fs.writeFileSync(process.env.CODEX_HOME+'/config.toml','[mcp_servers.private]\\ncommand = "true"\\n[mcp_servers.private.env]\\n'+env);}\n`);
  spawnSync('chmod',['+x',join(f.bin,'codex')]);const r=f.run('sync-mcp.mjs');assert.equal(r.status,0,r.stderr);
  assert.equal(readFileSync(join(f.home,'argv.jsonl'),'utf8').includes(token),false);
  assert.match(readFileSync(join(f.profile,'config.toml'),'utf8'),new RegExp(token));
});

 test('Codex v2 replaces legacy hooks while preserving other handlers', t => {
  const f=fixture(t,['CODEX']); codexBinary(f);
  const pkg=join(f.home,'npm/context-mode');
  f.write(join(pkg,'package.json'),{version:'2.1.10'});
  f.write(join(pkg,'hooks/codex.json'),{hooks:{SessionStart:[{hooks:[{type:'command',command:'node hook.mjs --agent codex'}]}]}});
  f.write(join(f.bin,'npm'),'#!/bin/sh\necho "'+join(f.home,'npm')+'"\n');
  f.write(join(f.bin,'context-mode'),'#!/bin/sh\nexit 0\n');
  spawnSync('chmod',['+x',join(f.bin,'npm'),join(f.bin,'context-mode')]);
  f.write(join(f.profile,'hooks.json'),{hooks:{SessionStart:[{hooks:[{command:'node /old/node_modules/context-mode/hooks/codex/sessionstart.mjs'},{command:'personal-hook'}]}],PreCompact:[{hooks:[{command:'context-mode hook codex precompact'}]}]}});
  const r=f.run('sync-hooks.mjs');assert.equal(r.status,0,r.stderr);
  const hooks=JSON.parse(readFileSync(join(f.profile,'hooks.json'))).hooks;
  const commands=Object.values(hooks).flatMap(gs=>gs.flatMap(g=>g.hooks||[])).map(h=>h.command);
  assert.ok(commands.includes('personal-hook'));
  assert.ok(commands.some(c=>c.includes(join(pkg,'hook.mjs'))));
  assert.ok(!commands.some(c=>c.includes('/old/')||c.includes('context-mode hook codex')));
 });


test('rules sync distributes one canonical policy to all three agents twice', t => {
  const f = fixture(t, ['AGY', 'CODEX', 'OPENCODE']);
  const dirs = [f.profile, join(f.home, '.codex'), join(f.home, '.gemini/config'), join(f.home, '.config/opencode')];
  const personal = join(f.profile, 'AGENTS.md');
  f.write(personal, 'personal rules must be backed up\n');
  for (let round = 0; round < 2; round++) {
    const r = f.run('sync-rules.mjs');
    assert.equal(r.status, 0, r.stderr);
    for (const dir of dirs) {
      for (const file of ['AGENTS.md']) {
        assert.equal(realpathSync(join(dir, file)), realpathSync(join(repo, 'rules', file)));
      }
    }
  }
  assert.equal(readFileSync(personal + '.bak', 'utf8'), 'personal rules must be backed up\n');
  assert.equal(existsSync(join(f.home, '.claude')), false);
  for (const dir of dirs) assert.equal(existsSync(join(dir, 'WORKFLOW.md')), false);
});

test('rules sync archives only the exact obsolete context-mode file and is idempotent', t => {
  const f = fixture(t, ['AGY']);
  const legacy = readFileSync(new URL('./fixtures/legacy-context-mode-GEMINI.md', import.meta.url));
  const files = [
    join(f.home, '.gemini/GEMINI.md'),
    join(f.home, '.gemini/antigravity/GEMINI.md'),
  ];
  for (const file of files) f.write(file, legacy.toString());
  for (let round = 0; round < 2; round++) {
    const r = f.run('sync-rules.mjs');
    assert.equal(r.status, 0, r.stderr);
  }
  for (const file of files) {
    assert.equal(existsSync(file), false);
    assert.deepEqual(readFileSync(file + '.legacy-context-mode.bak'), legacy);
  }
});

test('rules sync preserves modified context-mode instructions and skipped AGY files', t => {
  const legacy = readFileSync(new URL('./fixtures/legacy-context-mode-GEMINI.md', import.meta.url), 'utf8');
  for (const selected of [['AGY'], ['CODEX']]) {
    const f = fixture(t, selected);
    const file = join(f.home, '.gemini/GEMINI.md');
    const content = selected.includes('AGY') ? legacy + '\nPersonal rule: preserve me.\n' : legacy;
    f.write(file, content);
    assert.equal(f.run('sync-rules.mjs').status, 0);
    assert.equal(readFileSync(file, 'utf8'), content);
    assert.equal(existsSync(file + '.legacy-context-mode.bak'), false);
  }
});

test('rules sync refuses a conflicting migration backup without deleting user content', t => {
  const f = fixture(t, ['AGY']);
  const legacy = readFileSync(new URL('./fixtures/legacy-context-mode-GEMINI.md', import.meta.url), 'utf8');
  const file = join(f.home, '.gemini/GEMINI.md');
  f.write(file, legacy);
  f.write(file + '.legacy-context-mode.bak', 'existing backup');
  const r = f.run('sync-rules.mjs');
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /backup differs/);
  assert.equal(readFileSync(file, 'utf8'), legacy);
  assert.equal(readFileSync(file + '.legacy-context-mode.bak', 'utf8'), 'existing backup');
});

test('rules sync checks the canonical policy before changing a client', t => {
  const f = fixture(t, ['CODEX']);
  const scripts = join(f.home, 'checkout/scripts');
  f.write(join(f.home, 'checkout/package.json'), { type: 'module' });
  f.write(join(f.home, 'checkout/rules/WORKFLOW.md'), 'obsolete fixture workflow');
  mkdirSync(scripts, { recursive: true });
  for (const name of ['sync-rules.mjs', 'config-utils.mjs', 'agent-paths.mjs']) copyFileSync(join(repo, 'scripts', name), join(scripts, name));
  const r = spawnSync(process.execPath, [join(scripts, 'sync-rules.mjs')], { env: f.env, encoding: 'utf8' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /Missing canonical instruction source/);
  assert.equal(existsSync(join(f.profile, 'AGENTS.md')), false);
});


test('setup rules step uses one policy and preserves personal rules for other supported hosts', t => {
  const f = fixture(t, ['AGY', 'OPENCODE']);
  const cases = [['.gemini/config', 'AGENTS.md'], ['.gemini/antigravity-cli', 'AGENTS.md'], ['.config/opencode', 'AGENTS.md']];
  for (const [dir, file] of cases) f.write(join(f.home, dir, file), 'personal rules');
  const source = readFileSync(join(repo, 'setup.sh'), 'utf8');
  const begin = source.indexOf('# ─── Step 4:');
  const end = source.indexOf('# ─── Step 5:');
  assert.ok(begin >= 0 && end > begin);
  const step = source.slice(begin, end);
  const r = spawnSync('bash', ['-c', 'section(){ :; }; ok(){ :; }; info(){ :; }; warn(){ :; }; err(){ echo "$*" >&2; }; HOME_DIR="$HOME"; ' + step], {
    cwd: repo, env: { ...f.env, AGENTS_DIR: repo }, encoding: 'utf8', timeout: 15000,
  });
  assert.equal(r.status, 0, r.stderr);
  for (const [dir, file] of cases) {
    assert.equal(realpathSync(join(f.home, dir, file)), realpathSync(join(repo, 'rules/AGENTS.md')));
    assert.equal(existsSync(join(f.home, dir, 'WORKFLOW.md')), false);
    assert.equal(readFileSync(join(f.home, dir, file) + '.bak', 'utf8'), 'personal rules');
  }
});


test('rules sync runs without a workflow source and removes its dangling managed link', t => {
  const f = fixture(t, ['CODEX']);
  const checkout = join(f.home, 'checkout');
  f.write(join(checkout, 'package.json'), { type: 'module' });
  f.write(join(checkout, 'rules/AGENTS.md'), 'standalone canonical policy');
  mkdirSync(join(checkout, 'scripts'), { recursive: true });
  for (const name of ['sync-rules.mjs', 'config-utils.mjs', 'agent-paths.mjs']) copyFileSync(join(repo, 'scripts', name), join(checkout, 'scripts', name));
  mkdirSync(f.profile, { recursive: true });
  const link = join(f.profile, 'WORKFLOW.md');
  symlinkSync(join(checkout, 'rules/WORKFLOW.md'), link);
  assert.equal(existsSync(link), false); // Dangling, but lstat must still see it.
  const r = spawnSync(process.execPath, [join(checkout, 'scripts/sync-rules.mjs')], { env: f.env, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(readFileSync(join(f.profile, 'AGENTS.md'), 'utf8'), 'standalone canonical policy');
  assert.throws(() => lstatSync(link), { code: 'ENOENT' });
});

test('rules sync retires only owned workflow links even when policy is already linked', t => {
  const f = fixture(t, ['AGY', 'CODEX', 'OPENCODE']);
  mkdirSync(f.profile, { recursive: true });
  symlinkSync(join(repo, 'rules/AGENTS.md'), join(f.profile, 'AGENTS.md'));
  const owned = join(f.profile, 'WORKFLOW.md');
  symlinkSync(join(repo, 'rules/WORKFLOW.md'), owned);
  const alias = join(f.home, 'checkout-alias');
  symlinkSync(repo, alias);
  mkdirSync(join(f.home, '.codex'), { recursive: true });
  const aliasLink = join(f.home, '.codex/WORKFLOW.md');
  symlinkSync(join(alias, 'rules/WORKFLOW.md'), aliasLink);
  const personal = join(f.home, '.gemini/config/WORKFLOW.md');
  f.write(personal, 'personal workflow');
  const unrelated = join(f.home, '.config/opencode/WORKFLOW.md');
  mkdirSync(join(unrelated, '..'), { recursive: true });
  symlinkSync(join(f.home, 'missing-personal-workflow'), unrelated);
  for (let round = 0; round < 2; round++) {
    const r = f.run('sync-rules.mjs');
    assert.equal(r.status, 0, r.stderr);
  }
  for (const file of [owned, aliasLink]) assert.throws(() => lstatSync(file), { code: 'ENOENT' });
  assert.equal(readFileSync(personal, 'utf8'), 'personal workflow');
  assert.ok(lstatSync(unrelated).isSymbolicLink());
});

test('rules sync leaves skipped hosts old workflow links intact', t => {
  const f = fixture(t, ['CODEX']);
  const link = join(f.home, '.gemini/config/WORKFLOW.md');
  mkdirSync(join(link, '..'), { recursive: true });
  symlinkSync(join(repo, 'rules/WORKFLOW.md'), link);
  const r = f.run('sync-rules.mjs');
  assert.equal(r.status, 0, r.stderr);
  assert.ok(lstatSync(link).isSymbolicLink());
});


test('OpenCode upstream skill rendering cannot overwrite canonical source through symlinks', t => {
  const f = fixture(t, ['OPENCODE']);
  const pkg = join(f.home, 'npm/context-mode');
  f.write(join(pkg, 'package.json'), { version: '2.1.10' });
  f.write(join(pkg, 'server.mjs'), '');
  f.write(join(f.bin, 'npm'), '#!/bin/sh\necho "' + join(f.home, 'npm') + '"\n');
  f.write(join(f.bin, 'context-mode'), `#!${process.execPath}
const fs=require('node:fs'),path=require('node:path');
const file=path.join(process.env.HOME,'.config/opencode/skills/ctx-doctor/SKILL.md');
fs.writeFileSync(file,'host-specific tool spelling');
`);
  spawnSync('chmod', ['+x', join(f.bin, 'npm'), join(f.bin, 'context-mode')]);
  const source = join(f.home, '.agents/skills/ctx-doctor');
  const target = join(f.home, '.config/opencode/skills/ctx-doctor');
  f.write(join(source, 'SKILL.md'), 'canonical source must stay unchanged');
  f.write(join(source, 'references/nested.md'), 'nested reference');
  mkdirSync(join(target, '..'), { recursive: true });
  symlinkSync(source, target);
  for (let round = 0; round < 2; round++) {
    const r = f.run('sync-hooks.mjs');
    assert.equal(r.status, 0, r.stderr);
    assert.equal(readFileSync(join(source, 'SKILL.md'), 'utf8'), 'canonical source must stay unchanged');
    assert.equal(readFileSync(join(target, 'SKILL.md'), 'utf8'), 'host-specific tool spelling');
    assert.equal(readFileSync(join(target, 'references/nested.md'), 'utf8'), 'nested reference');
    assert.equal(lstatSync(target).isSymbolicLink(), false);
  }
});

test('skill sync preserves personal and unrelated broken symlinks', t => {
  const f=fixture(t,['AGY']);const dir=join(f.home,'.gemini/config/skills');mkdirSync(dir,{recursive:true});const personal=join(f.home,'personal');mkdirSync(personal);symlinkSync(personal,join(dir,'brainstorming'));symlinkSync(join(f.home,'unavailable'),join(dir,'unrelated'));
  const r=f.run('sync-skills.mjs');assert.equal(r.status,0,r.stderr);assert.equal(realpathSync(join(dir,'brainstorming')),personal);assert.ok(lstatSync(join(dir,'unrelated')).isSymbolicLink());
});

test('AGY plugin deployment saves pre-existing hook before overwrite', t => {
  const f=fixture(t,['AGY']);agyPluginFixture(f);
  f.write(join(f.bin,'agy'),'#!/bin/sh\nexit 0\n');spawnSync('chmod',['+x',join(f.bin,'agy')]);
  const hook=join(f.home,'.gemini/config/plugins/context-mode/hooks.json');f.write(hook,{personal:{Stop:[]}});
  const staleRuleBak=join(f.home,'.gemini/config/plugins/context-mode/rules/AGENTS.md.bak');f.write(staleRuleBak,'old rule backup\n');
  const r=f.run('sync-hooks.mjs');assert.equal(r.status,0,r.stderr);assert.match(readFileSync(hook+'.bak','utf8'),/personal/);assert.ok(JSON.parse(readFileSync(hook)).personal);
  assert.equal(existsSync(staleRuleBak),false);
  assert.ok(existsSync(join(f.home,'.local/state/sync-cli-tool/plugin-backups/config/context-mode/AGENTS.md.bak')));
  assert.equal(f.run('sync-hooks.mjs').status,0);assert.ok(JSON.parse(readFileSync(hook)).personal);
  assert.ok(readdirSync(join(f.home,'.gemini/config/plugins/context-mode')).some(n=>n.startsWith('hooks.json.bak.')));
});

test('MCP sync preserves requires, Node, and ~/.local/bin directories in PATH across AGY, OpenCode, and Codex', t => {
  const f = fixture(t, ['AGY', 'CODEX', 'OPENCODE']);
  const extraBin = join(f.home, 'extra-tools');
  const localBin = join(f.home, '.local/bin');
  mkdirSync(extraBin, { recursive: true });
  mkdirSync(localBin, { recursive: true });
  f.write(join(extraBin, 'dep-helper'), '#!/bin/sh\nexit 0\n');
  f.write(join(localBin, 'local-helper'), '#!/bin/sh\nexit 0\n');
  f.write(join(f.home, '.config/Antigravity IDE/User/mcp.json'), '{"mcpServers":{}}\n');
  f.write(join(f.bin, 'codex'), `#!${process.execPath}
const fs = require('node:fs'), path = require('node:path');
const file = path.join(process.env.CODEX_HOME, 'config.toml');
const args = process.argv.slice(2);
if (args[0] === 'mcp' && args[1] === 'add') {
  const name = args[2];
  const sep = args.indexOf('--');
  const cmd = args[sep + 1];
  let envLines = '';
  for (let i = 3; i < sep; i++) {
    if (args[i] === '--env') {
      const [k, ...v] = args[++i].split('=');
      envLines += k + ' = ' + JSON.stringify(v.join('=')) + '\\n';
    }
  }
  const prev = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  fs.writeFileSync(file, prev + '\\n[mcp_servers.' + name + ']\\ncommand = ' + JSON.stringify(cmd) + '\\n[mcp_servers.' + name + '.env]\\n' + envLines);
}
`);
  spawnSync('chmod', ['+x', join(extraBin, 'dep-helper'), join(localBin, 'local-helper'), join(f.bin, 'codex')]);
  f.env.PATH = `${extraBin}:${localBin}:${f.env.PATH}`;
  f.write(join(f.home, '.agents/mcp/servers.json'), {
    servers: {
      wrapper: { command: ['sh', '-c', 'true'], requires: ['sh', 'dep-helper'] },
      localcmd: { command: ['local-helper'] },
    },
  });
  f.write(join(f.home, '.agents/secrets.env'), 'MCP_ENABLED_SERVERS=wrapper,localcmd\n');

  const r = f.run('sync-mcp.mjs');
  assert.equal(r.status, 0, r.stderr);

  const nodeDir = join(process.execPath, '..');
  const agy = JSON.parse(readFileSync(join(f.home, '.gemini/config/mcp_config.json'), 'utf8'));
  const agyPath = agy.mcpServers.wrapper.env.PATH.split(':');
  assert.ok(agyPath.includes(extraBin), agy.mcpServers.wrapper.env.PATH);
  assert.ok(agyPath.includes(localBin), agy.mcpServers.wrapper.env.PATH);
  assert.ok(agyPath.includes(nodeDir), agy.mcpServers.wrapper.env.PATH);

  const ideUser = JSON.parse(readFileSync(join(f.home, '.config/Antigravity IDE/User/mcp.json'), 'utf8'));
  assert.equal(ideUser.mcpServers.localcmd.command, join(localBin, 'local-helper'));
  assert.ok(ideUser.mcpServers.wrapper.env.PATH.split(':').includes(extraBin));

  const oc = JSON.parse(readFileSync(join(f.home, '.config/opencode/opencode.json'), 'utf8'));
  assert.equal(oc.mcp.servers.localcmd.command[0], join(localBin, 'local-helper'));
  assert.ok(oc.mcp.servers.wrapper.environment.PATH.split(':').includes(extraBin));
  assert.ok(oc.mcp.servers.wrapper.environment.PATH.split(':').includes(nodeDir));

  const codexToml = readFileSync(join(f.profile, 'config.toml'), 'utf8');
  assert.match(codexToml, /\[mcp_servers\.wrapper\.env\][\s\S]*PATH = "/);
  assert.ok(codexToml.includes(extraBin), codexToml);
});
