import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { pathToFileURL } from 'node:url';
export async function connect() {
  const { createCrmLogicMcpServer } = await import(pathToFileURL(process.cwd() + '/dist/src/mcp/server.js'));
  const server = createCrmLogicMcpServer();
  const client = new Client({ name: 'quality-evaluation', version: '1' });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await server.connect(a);
  await client.connect(b);
  async function call(args, name = 'ask_universal_intelligence') {
    const result = await client.callTool({ name, arguments: args });
    if (result.isError) throw Error(result.content[0].text);
    return result.content[0].text;
  }
  return { client, call };
}
