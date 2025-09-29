// src/storage.js
import fs from 'fs-extra';
import path from 'path';

const BASE = path.resolve(process.cwd(), 'info');

export function ensureStructure(){
  return fs.ensureDir(BASE)
    .then(()=> fs.ensureDir(path.join(BASE,'servers')))
    .then(()=> fs.ensureDir(path.join(BASE,'keys')))
    .then(()=> fs.ensureDir(path.join(BASE,'sessions')))
    .then(()=> fs.ensureDir(path.join(BASE,'logs')));
}

export const paths = {
  servers: (id) => path.join(BASE, 'servers', `${id}.json`),
  keys: (id) => path.join(BASE, 'keys', `${id}.key`),
  sessions: (id) => path.join(BASE, 'sessions', `${id}.json`),
  logFile: (sessionId, commandId) => path.join(BASE, 'logs', sessionId, `${commandId}.log`),
  sessionLogsDir: (sessionId) => path.join(BASE, 'logs', sessionId),
};

export async function writeJSON(p, obj){
  await fs.outputJson(p, obj, { spaces: 2 });
}
export async function readJSON(p){
  return fs.readJson(p).catch(()=> null);
}
export async function writeFile(p, content){
  await fs.outputFile(p, content);
}
export async function readFile(p){
  return fs.readFile(p, 'utf8').catch(()=> null);
}
export async function deleteFile(p){
  return fs.remove(p);
}
