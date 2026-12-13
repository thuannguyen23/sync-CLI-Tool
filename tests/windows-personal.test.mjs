import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
test('Windows personal skills preserve entries, exclude business skills and repeat safely', {skip:process.platform !== 'win32'}, () => {
 const home=mkdtempSync(join(tmpdir(),'personal-sync-'));
 try {
  const skills=join(home,'.codex','skills'); mkdirSync(join(skills,'brainstorming'),{recursive:true});
  writeFileSync(join(skills,'brainstorming','personal.txt'),'keep');
  for(let i=0;i<2;i++) {
   const run=spawnSync('powershell',['-NoProfile','-File',resolve('setup-windows.ps1'),'-SkipMcp'],{env:{...process.env,USERPROFILE:home,CODEX_HOME:join(home,'.codex')},encoding:'utf8'});
   assert.equal(run.status,0,run.stdout+run.stderr);
  }
  assert.equal(readFileSync(join(skills,'brainstorming','personal.txt'),'utf8'),'keep');
  assert.ok(existsSync(join(skills,'systematic-debugging','SKILL.md')));
  for(const name of ['csharp-machine-vision','wpf-machine-vision','opencvsharp-machine-vision','machine-vision-standard']) {
   assert.ok(existsSync(join(skills,name,'SKILL.md')), `Missing Windows learning skill: ${name}`);
  }
  for(const name of ['ecb-api-plan','ecb-code-review','forbes-api-plan','forbes-code-review']) assert.equal(existsSync(join(skills,name)),false);
 } finally { rmSync(home,{recursive:true,force:true}); }
});
