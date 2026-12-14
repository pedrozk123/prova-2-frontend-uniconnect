import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

import sequelize from './database/connection.js';
import './app/Models/index.js';

import loadTools from './utils/loadTools.js';

const server = new McpServer({
    name: 'uniconnect-mcp',
    version: '1.0.0'
});

async function start() {
    try {
        await sequelize.authenticate();

        const tools = await loadTools();

        for (const tool of tools) {
            server.registerTool(
                tool.name,
                {
                    description: tool.description,
                    inputSchema: tool.inputSchema
                },
                async args => {
                    try {
                        const result = await tool.handle(args);

                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(result)
                                }
                            ]
                        };
                    } catch (error) {
                        return {
                            isError: true,
                            content: [
                                {
                                    type: 'text',
                                    text: error.message
                                }
                            ]
                        };
                    }
                }
            );

            console.error(
                `[MCP] Tool carregada: ${tool.name}`
            );
        }

        const transport = new StdioServerTransport();

        await server.connect(transport);

        console.error('[MCP] Servidor iniciado');
    } catch (error) {
        console.error('[MCP]', error.message);

        process.exit(1);
    }
}

start();