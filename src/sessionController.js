// src/sessionController.js
import { createSession as create } from './sshAgent.js';
import { readJSON, writeJSON, paths } from './storage.js';

export async function createSession(serverId, meta){
  return create(serverId, meta);
}

export async function readSession(sessionId){
  return readJSON(paths.sessions(sessionId));
}

export async function deleteSession(sessionId){
  return writeJSON(paths.sessions(sessionId), null); // or fs.remove
}
