import { Client } from '@modelcontextprotocol/sdk/client/index.js';

import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const client = new Client({
    name: 'uniconnect-test',
    version: '1.0.0'
});

const transport = new StdioClientTransport({
    command: 'node',
    args: ['_mcp.js'],
    env: {
        ...process.env
    }
});

async function test() {
    try {
        await client.connect(transport);

        const tools = await client.listTools();

        console.log('\nTools disponiveis:');

        console.log(
            tools.tools.map(tool => tool.name)
        );

        const tests = [
            {
                name: 'search_users',
                arguments: {
                    query: 'Pedro'
                }
            },
            {
                name: 'list_courses',
                arguments: {
                    limit: 5
                }
            },
            {
                name: 'get_user_profile',
                arguments: {
                    userId: 1
                }
            }
        ];

        for (const item of tests) {
            const result = await client.callTool(item);

            if (result.isError) {
                throw new Error(
                    JSON.stringify(result.content)
                );
            }

            console.log(`\n[TESTE] ${item.name}`);

            console.log(
                JSON.stringify(result.content, null, 2)
            );
        }

        console.log('\n[MCP] Todos os testes passaram');
    } catch (error) {
        console.error('[TESTE]', error.message);

        process.exitCode = 1;
    } finally {
        await client.close();
    }
}

test();