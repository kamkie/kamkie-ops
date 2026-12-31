import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { delimiter, dirname, extname, join, resolve } from 'node:path';

// npm installs CLIs on Windows as .cmd files, which Node cannot start without a shell.
// Read the JavaScript entry point from the shim so arguments never pass through cmd.exe.
export function resolveCommand(name, env = process.env, platform = process.platform) {
  if (name === 'node') return [process.execPath];
  if (platform !== 'win32' || extname(name)) return [name];
  const path = env.Path ?? env.PATH ?? '';
  for (const folder of path.split(delimiter).filter(Boolean)) {
    const executable = join(folder, `${name}.exe`);
    if (existsSync(executable)) return [executable];
    const shim = join(folder, `${name}.cmd`);
    if (existsSync(shim)) {
      const script = /"%(?:~dp0|dp0%)\\([^"]+\.[cm]?js)"/.exec(readFileSync(shim, 'utf8'))?.[1];
      if (script) return [process.execPath, resolve(dirname(shim), script)];
    }
  }
  return [name];
}

function stop(child) {
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
  } else {
    try { process.kill(-child.pid, 'SIGKILL'); } catch { child.kill('SIGKILL'); }
  }
}

export function run(argv, { cwd, input = '', timeoutMs = 60000, env = process.env } = {}) {
  const [command, ...prefix] = resolveCommand(argv[0], env);
  const started = performance.now();
  return new Promise((done) => {
    const child = spawn(command, [...prefix, ...argv.slice(1)], {
      cwd, env, windowsHide: true, detached: process.platform !== 'win32',
    });
    const chunks = { stdout: [], stderr: [] };
    let timedOut = false;
    let settled = false;
    const finish = (exitCode, error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      done({
        exitCode, timedOut, error,
        stdout: Buffer.concat(chunks.stdout).toString('utf8'),
        stderr: Buffer.concat(chunks.stderr).toString('utf8'),
        seconds: Math.round((performance.now() - started) / 100) / 10,
      });
    };
    const timer = setTimeout(() => { timedOut = true; stop(child); }, timeoutMs);
    child.stdout.on('data', (chunk) => chunks.stdout.push(chunk));
    child.stderr.on('data', (chunk) => chunks.stderr.push(chunk));
    child.on('error', (error) => finish(null, error.message));
    child.on('close', (code) => finish(code));
    child.stdin.on('error', () => {});
    child.stdin.end(input);
  });
}

export async function eachLimited(items, limit, work) {
  let next = 0;
  const slots = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) await work(items[next++]);
  });
  await Promise.all(slots);
}
