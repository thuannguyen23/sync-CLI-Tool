#!/usr/bin/env node

const LAYER_CARDS = {
  domain: 'domain-and-valueobject.md (no static methods except Factory, immutable transitions, is*/can* predicates)',
  value: 'domain-and-valueobject.md (3-file Composite ID + 4 static Factory methods, no Express/Prisma)',
  useCase: 'usecase-and-coordinator.md (2-phase create/executeCreate, A->Z alignment, 5-line JSDoc blocks, Coordinator cross-domain only)',
  service: 'service-and-repository.md (pure CRUD, 2-line await/return, execute* returns entity, guaranteeNo*Operation)',
  repository: 'service-and-repository.md (Mapper rowToProps/toPersistence, // Mapper group, constructor tx, Collection return)',
  api: 'service-and-repository.md (I*APIRepository + private ApiClient + Mock client in src/api/)',
  controller: 'controller-and-http.md (1 endpoint = 1 UseCase, $transaction for commands ONLY, $disconnect in finally, .http file)',
};

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => { raw += chunk; });
process.stdin.on('end', () => {
  let payload = {};
  try { payload = JSON.parse(raw || '{}'); } catch { payload = {}; }

  const args = payload.toolCall?.args || {};
  const target = String(args.Path || args.TargetFile || args.path || '');
  const match = target.match(/functions\/src\/(domain|value|useCase|service|repository|api|controller)\//);

  if (!match) {
    process.stdout.write(JSON.stringify({ decision: 'allow' }) + '\n');
    return;
  }

  const layer = match[1];
  const note = LAYER_CARDS[layer];
  process.stdout.write(JSON.stringify({
    decision: 'allow',
    reason: `[ECB ${layer}] Check functions/src/${layer}/AGENTS.md & .agents/skills/ecb-new-api/references/${note}`,
  }) + '\n');
});
