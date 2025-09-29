import fs from 'fs-extra';
import path from 'path';
import { makeId, nowIso } from '../src/utils.js';
import * as serverCtrl from '../src/serverController.js';
import * as sessionCtrl from '../src/sessionController.js';
import * as commandCtrl from '../src/commandController.js';

async function testFlow() {
  console.log('\n--- 1️. Create Server ---');
  const server = await serverCtrl.createServer({
    hostname: 'example.com',
    port: 22,
    username: 'raj',
    password: 'dummyPass123',  // dummy credential
  });
  console.log('created server', server);

  console.log('\n--- 2️. Test Connection ---');
  const testResult = await serverCtrl.testConnection(server.serverId);
  console.log('connection test', testResult);

  console.log('\n--- 3️. Create Session ---');
  const session = await sessionCtrl.createSession(server.serverId, { purpose: 'demo' });
  console.log('session', session);

  console.log('\n--- 4️. Run Command (Async) ---');
  const cmd = await commandCtrl.runCommand(session.sessionId, 'ls -la');
  console.log('scheduled command', cmd);

  console.log('\n--- 5️. Wait for background simulated execution (2s) ---');
  await new Promise(r => setTimeout(r, 2200));

  console.log('\n--- 6️. Fetch Logs ---');
  const logs = await commandCtrl.listLogs(session.sessionId);
  console.log('logs', logs);

  console.log('\n--- 7️. Update Server (Optional) ---');
  const updatedServer = await serverCtrl.updateServer(server.serverId, { hostname: 'new-host.example.com' });
  console.log('updated server', updatedServer);

  console.log('\n--- 8️. Delete Server, Session, Command (Optional Cleanup) ---');
  await commandCtrl.deleteAllLogs(session.sessionId);
  await sessionCtrl.deleteSession(session.sessionId);
  await serverCtrl.deleteServer(server.serverId);
  console.log('cleanup done');
}

// Run the flow
testFlow().catch(err => console.error('Error in testFlow:', err));
