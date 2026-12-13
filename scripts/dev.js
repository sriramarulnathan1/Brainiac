import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backendDir = path.join(rootDir, 'CYBERPUNKQUIZ');
const viteCli = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');

const services = [
  {
    name: 'API',
    command: process.execPath,
    args: ['--watch', path.join(backendDir, 'src', 'server.js')],
    cwd: backendDir
  },
  {
    name: 'UI',
    command: process.execPath,
    args: [viteCli, '--host', '0.0.0.0'],
    cwd: rootDir
  }
];

const children = services.map(({ name, command, args, cwd }) => {
  const child = spawn(command, args, { cwd, stdio: 'inherit', env: process.env });

  child.on('error', (error) => {
    console.error(`[${name}] Could not start: ${error.message}`);
    shutdown(1);
  });

  child.on('exit', (code, signal) => {
    if (stopping) return;
    const result = signal ? `signal ${signal}` : `exit code ${code}`;
    console.error(`[${name}] Stopped with ${result}.`);
    shutdown(code ?? 1);
  });

  return child;
});

let stopping = false;

function shutdown(exitCode) {
  if (stopping) return;
  stopping = true;

  const running = children.filter((child) => child.exitCode === null && child.signalCode === null);
  if (running.length === 0) {
    process.exit(exitCode);
    return;
  }

  for (const child of running) child.kill('SIGTERM');

  const forceExit = setTimeout(() => {
    for (const child of running) {
      if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
    }
    process.exit(exitCode);
  }, 5000);
  forceExit.unref();

  Promise.all(running.map((child) => new Promise((resolve) => child.once('exit', resolve))))
    .then(() => {
      clearTimeout(forceExit);
      process.exit(exitCode);
    });
}

process.once('SIGINT', () => shutdown(0));
process.once('SIGTERM', () => shutdown(0));
