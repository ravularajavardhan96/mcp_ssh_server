// src/mcpServer.js
import express from 'express';
import * as serverCtrl from './serverController.js';
import * as sessionCtrl from './sessionController.js';
import * as commandCtrl from './commandController.js';
// console.log('commandCtrl object:', commandCtrl);
import { connectServer } from './sshAgent.js';
// import { createMCP } from '@modelcontextprotocol/sdk';
// console.log('sessionCtrl:', sessionCtrl);
// console.log('commandCtrl:', commandCtrl);
// console.log('commandCtrl exports:', Object.keys(commandCtrl));



const app = express();
app.use(express.json());

// --- Server endpoints ---
app.post('/createServer', async (req, res) => {
  try {

    const server = await serverCtrl.createServer(req.body);
    res.json(server);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/readServer/:serverId', async (req, res) => {
  try {
    const server = await serverCtrl.readServer(req.params.serverId);
    res.json(server);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/updateServer', async (req, res) => {
  try {
    const server = await serverCtrl.updateServer(req.body.serverId, req.body.patch);
    res.json(server);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/deleteServer/:serverId', async (req, res) => {
  try {
    const result = await serverCtrl.deleteServer(req.params.serverId);
    res.json({ success: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/testConnection/:serverId', async (req, res) => {
  try {
    const result = await connectServer(req.params.serverId);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Session endpoints ---
// src/mcpServer.js
app.post('/createSession', async (req, res) => {
  console.log('sessionCtrl object:', sessionCtrl);
  console.log('Incoming body:', req.body);

  try {
    const session = await sessionCtrl.createSession(req.body.serverId, req.body.meta);
    res.json(session);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});



app.get('/readSession/:sessionId', async (req, res) => {
  try {
    const session = await sessionCtrl.readSession(req.params.sessionId);
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/deleteSession/:sessionId', async (req, res) => {
  try {
    await sessionCtrl.deleteSession(req.params.sessionId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// --- Command endpoints ---
app.post('/runCommand', async (req, res) => {
  try {
    const result = await commandCtrl.runCommand(req.body.sessionId, req.body.command);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/listLogs/:sessionId', async (req, res) => {
  try {
    const logs = await commandCtrl.listLogs(req.params.sessionId);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Start server ---
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`MCP-like server running at http://localhost:${PORT}`);
});


// createMCP({
//   serverName: 'ssh-mcp-agent',
//   description: 'Manage servers and run commands via SSH',
//   port: 3000,
//   capabilities: {
//     createServer: async (params) => serverCtrl.createServer(params),
//     readServer: async ({ serverId }) => serverCtrl.readServer(serverId),
//     testConnection: async ({ serverId }) => serverCtrl.testConnection(serverId),
//     createSession: async ({ serverId, meta }) => sessionCtrl.createSession(serverId, meta),
//     runCommand: async ({ sessionId, command }) => commandCtrl.runCommand(sessionId, command),
//     listLogs: async ({ sessionId, commandId }) => commandCtrl.listLogs(sessionId, { commandId })
//   }
// });