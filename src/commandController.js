import { writeJSON, readJSON, paths } from './storage.js';
import { makeId, nowIso } from './utils.js';
import { runCommand as sshRunCommand } from './sshAgent.js';
import fs from 'fs-extra';

export async function runCommand(sessionId, commandStr) {
  return sshRunCommand(sessionId, commandStr);
}

export async function listLogs(sessionId) {
  const dir = paths.sessionLogsDir(sessionId); // ← use sessionLogsDir
  const files = await fs.readdir(dir).catch(() => []);
  const logs = [];

  for (const f of files) {
    const content = await fs.readFile(`${dir}/${f}`, 'utf-8').catch(() => null);
    if (content) logs.push({ file: f, content });
  }
  return logs;
}

export async function deleteAllLogs(sessionId) {
  const dir = paths.sessionLogsDir(sessionId);
  await fs.remove(dir).catch(() => null);
}
