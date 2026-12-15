import assert from 'node:assert/strict';

import { Client } from '@modelcontextprotocol/sdk/client/index.js';

import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const client = new Client({
    name: 'uniconnect-test',
    version: '1.0.0'
});

const transport = new StreamableHTTPClientTransport(
    new URL(
        process.env.MCP_URL ||
        'http://localhost:3003/mcp'
    )
);

async function test() {
    try {
        await client.connect(transport);

        console.log('[MCP] Conexao HTTP estabelecida');

        const tools = await client.listTools();

        const names = tools.tools.map(
            tool => tool.name
        );

        console.log('\nTools disponiveis:');
        console.log(names);

        assert.ok(names.includes('search_users'));
        assert.ok(names.includes('list_courses'));
        assert.ok(names.includes('get_user_profile'));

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

        const invalid = await client.callTool({
            name: 'get_user_profile',
            arguments: {
                userId: -1
            }
        });

        assert.equal(invalid.isError, true);

        console.log(
            '\n[OK] Argumento invalido rejeitado'
        );

        console.log(
            '\n[MCP] Todos os testes passaram'
        );
    } catch (error) {
        console.error('[TESTE]', error.message);

        process.exitCode = 1;
    } finally {
        await client.close();
    }
}

test();