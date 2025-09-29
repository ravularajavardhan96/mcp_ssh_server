// src/index.js
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { createAgentServer } = require("@modelcontextprotocol/sdk");

// your existing code
import * as serverCtrl from './serverController.js';
import * as sessionCtrl from './sessionController.js';
import * as commandCtrl from './commandController.js';
import { connectServer } from './sshAgent.js';

async function start() {
  const server = createAgentServer({
    name: 'ssh-mcp-agent',
    actions: {
      create_server: async (params) => serverCtrl.createServer(params),
      read_server: async ({serverId}) => serverCtrl.readServer(serverId),
      update_server: async (params) => serverCtrl.updateServer(params.serverId, params.patch),
      delete_server: async ({serverId}) => serverCtrl.deleteServer(serverId),
      test_connection: async ({serverId}) => connectServer(serverId),
      create_session: async ({serverId, meta}) => sessionCtrl.createSessionForServer(serverId, meta),
      read_session: async ({sessionId}) => sessionCtrl.readSession(sessionId),
      run_command: async ({sessionId, command}) => commandCtrl.run(sessionId, command),
      list_logs: async ({sessionId}) => commandCtrl.listLogs(sessionId),
    }
  });

  await server.listen();
  console.log('MCP SSH Agent running');
}

start().catch(err => {
  console.error(err);
  process.exit(1);
});
