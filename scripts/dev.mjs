import { spawn } from 'node:child_process';

const children = [
  spawn('yarn', ['dev'], {
    cwd: new URL('../packages/api', import.meta.url),
    stdio: 'inherit',
    shell: true,
    env: process.env,
  }),
  spawn('yarn', ['dev'], {
    cwd: new URL('../packages/client', import.meta.url),
    stdio: 'inherit',
    shell: true,
    env: process.env,
  }),
];

function shutdown() {
  for (const child of children) {
    child.kill('SIGTERM');
  }
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
