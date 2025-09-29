// src/serverController.js
import { paths, writeJSON, readJSON, deleteFile } from './storage.js';
import { makeId, nowIso } from './utils.js';
import { connectServer } from './sshAgent.js';
import fs from 'fs-extra';

export async function createServer({hostname, port=22, username, password, key }){
  const serverId = makeId('server');
  const obj = {
    serverId,
    hostname,
    port,
    username,
    createdAt: nowIso(),
    credentialStored: !!(password||key),
    status: 'unknown'
  };
  await writeJSON(paths.servers(serverId), obj);
  if(password || key){
    const keyContent = password ? `password:${password}` : key;
    await fs.outputFile(paths.keys(serverId), keyContent);
  }
  return obj;
}

export async function readServer(serverId){
  return readJSON(paths.servers(serverId));
}

export async function updateServer(serverId, patch){
  const cur = await readJSON(paths.servers(serverId));
  if(!cur) throw new Error('Server not found');
  const merged = {...cur, ...patch, updatedAt: nowIso()};
  await writeJSON(paths.servers(serverId), merged);
  return merged;
}

export async function deleteServer(serverId){
  await deleteFile(paths.servers(serverId));
  await deleteFile(paths.keys(serverId));
  return true;
}

export async function testConnection(serverId) {
  const result = await connectServer(serverId);  // uses dummy SSH simulation
  return result;
}
