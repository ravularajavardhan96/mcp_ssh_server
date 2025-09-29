// src/sshAgent.js
import { paths, writeJSON, readJSON, writeFile, readFile, ensureStructure } from './storage.js';
import { makeId, nowIso, randomBool } from './utils.js';
import fs from 'fs-extra';
import path from 'path';


await ensureStructure();

// Dummy connect: simulates success/failure and writes status into server file
export async function connectServer(serverId){
  const serverPath = paths.servers(serverId);
  const server = await readJSON(serverPath);
  if(!server) throw new Error('Server not found');

  // simulate connection test
  const success = randomBool(85); // 85% success by default
  server.lastTest = {
    time: nowIso(),
    success,
    message: success ? 'Simulated connection successful' : 'Simulated connection failed'
  };

  await writeJSON(serverPath, server);
  return server.lastTest;
}

// Create a session linked to server
export async function createSession(serverId, meta = {}){
  const serverPath = paths.servers(serverId);
  const server = await readJSON(serverPath);
  if(!server) throw new Error('Server not found');

  const sessionId = makeId('session');
  const session = {
    sessionId,
    serverId,
    createdAt: nowIso(),
    meta,
    status: 'open'
  };

  await writeJSON(paths.sessions(sessionId), session);
  await fs.ensureDir(paths.sessionLogsDir(sessionId));
  return session;
}

// Run command: simulate asynchronous execution, write log file and metadata
export async function runCommand(sessionId, command){
  const session = await readJSON(paths.sessions(sessionId));
  if(!session) throw new Error('Session not found');

  const commandId = makeId('cmd');
  const start = nowIso();
  const meta = {
    commandId,
    sessionId,
    command,
    start,
    status: 'running'
  };

  // Immediate metadata save (optional: could be stored in session or separate metadata file)
  await writeJSON(paths.logFile(sessionId, `${commandId}.meta.json`), meta).catch(()=>{});

  // Simulate running in "background": use setTimeout but return immediately with commandId
  setTimeout(async ()=>{
    const success = randomBool(90);
    const output = success ? `Simulated output for "${command}" on session ${sessionId}` : `Simulated failure running "${command}"`;
    const end = nowIso();

    const logContent = [
      `command: ${command}`,
      `commandId: ${commandId}`,
      `sessionId: ${sessionId}`,
      `status: ${success ? 'success' : 'failure'}`,
      `start: ${start}`,
      `end: ${end}`,
      ``,
      `output:`,
      output
    ].join('\n');

    await writeFile(paths.logFile(sessionId, commandId), logContent);
    // Update meta to finished
    meta.status = success ? 'success' : 'failure';
    meta.end = end;
    await writeJSON(paths.logFile(sessionId, `${commandId}.meta.json`), meta);
  }, Math.random()*1500 + 300); // random short delay

  return { commandId, sessionId, start, status: 'scheduled' };
}

// Fetch logs with filter options: sessionId optional; filter by commandId, status, timeRange
export async function fetchLogs({ sessionId, commandId } = {}){
  if(!sessionId) throw new Error('sessionId required for fetchLogs');
  const dir = paths.sessionLogsDir(sessionId);
  const exists = await fs.pathExists(dir);
  if(!exists) return [];

  const files = await fs.readdir(dir);
  // Only return .log files (not .meta.json)
  const logFiles = files.filter(f => f.endsWith('.log'));
  let results = [];
  for(const f of logFiles){
    if(commandId && !f.startsWith(commandId)) continue;
    const content = await readFile(path.join(dir, f)).catch(()=>null);
    results.push({ file: f, content });
  }
  return results;
}
