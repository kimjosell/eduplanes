import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtemp, writeFile, rm, copyFile, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const listen = server => new Promise(resolve => server.listen(0, '127.0.0.1', resolve));

test('local configuration reaches the provider without exposing its credential', { timeout: 15000 }, async () => {
  let authorization, model;
  const provider = createServer(async (req, res) => {
    authorization = req.headers.authorization;
    let body = '';
    for await (const chunk of req) body += chunk;
    model = JSON.parse(body).model;
    res.writeHead(500, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: { message: 'simulated error' } }));
  });
  await listen(provider);
  const probe = createServer(); await listen(probe);
  const port = probe.address().port; await new Promise(resolve => probe.close(resolve));
  const dir = await mkdtemp(join(tmpdir(), 'eduplanes-env-'));
  await writeFile(join(dir, '.env'), `OPENAI_API_KEY=fake-local-key\nOPENAI_BASE_URL=http://127.0.0.1:${provider.address().port}/v1\nPORT=${port}\n`);
  for (const file of ['package.json', 'tsconfig.json', 'server.mjs', 'app.tsx', 'ai.ts', 'record.ts', 'export.ts']) await copyFile(resolve(file), join(dir, file));
  await symlink(resolve('node_modules'), join(dir, 'node_modules'));
  const env = { ...process.env }; delete env.OPENAI_API_KEY; delete env.OPENAI_BASE_URL; delete env.OPENAI_MODEL; delete env.PORT;
  const child = spawn('npm', ['run', 'server'], { cwd: dir, env, stdio: 'ignore', detached: true });
  const exited = new Promise(resolve => child.once('exit', resolve));
  try {
    let response;
    for (let i = 0; i < 200; i++) {
      try { response = await fetch(`http://127.0.0.1:${port}/api/suggestions`, {method:'POST', headers:{'content-type':'application/json','connection':'close'}, body:JSON.stringify({answers:{learning:'Letras',difficulties:'Sonidos',interests:'',families:'',community:'',resources:'Libros',barriers:'',strengths:''},approvedContext:''})}); break; }
      catch { await new Promise(resolve => setTimeout(resolve, 50)); }
    }
    assert.ok(response, 'server starts');
    assert.equal(response.status, 502);
    assert.equal(authorization, 'Bearer fake-local-key');
    assert.equal(model, 'gpt-5-mini');
    assert.doesNotMatch(await response.text(), /fake-local-key/);
  } finally {
    try { process.kill(-child.pid, 'SIGTERM'); } catch {}
    await exited;
    provider.closeAllConnections();
    await new Promise(resolve => provider.close(resolve)); await rm(dir, { recursive: true, force: true });
  }
});
