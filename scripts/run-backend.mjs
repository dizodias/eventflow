import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const backendDir = join(projectRoot, 'backend');
const isWindows = process.platform === 'win32';
const mvnw = join(backendDir, isWindows ? 'mvnw.cmd' : 'mvnw');
const command = isWindows ? `"${mvnw}" spring-boot:run` : mvnw;
const args = isWindows ? [] : ['spring-boot:run'];

const child = spawn(command, args, {
  cwd: backendDir,
  stdio: 'inherit',
  shell: isWindows,
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 1);
});
