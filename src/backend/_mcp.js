import express from 'express';

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';

import sequelize from './database/connection.js';
import './app/Models/index.js';

import loadTools from './utils/loadTools.js';

function createServer(tools) {
    const server = new McpServer({
        name: 'uniconnect-mcp',
        version: '1.0.0'
    });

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
                    console.error('[MCP]', error.message);

                    return {
                        isError: true,
                        content: [
                            {
                                type: 'text',
                                text: 'Nao foi possivel executar a ferramenta'
                            }
                        ]
                    };
                }
            }
        );
    }

    return server;
}

async function start() {
    try {
        await sequelize.authenticate();

        const tools = await loadTools();

        if (process.argv.includes('--stdio')) {
            const server = createServer(tools);

            await server.connect(
                new StdioServerTransport()
            );

            console.error('[MCP] Servidor STDIO iniciado');

            return;
        }

        const app = express();

        const port = Number(
            process.env.MCP_PORT || 3003
        );

        app.use(express.json({
            limit: '100kb'
        }));

        app.get('/health', (req, res) => {
            res.json({
                status: 'ok',
                service: 'uniconnect-mcp',
                tools: tools.length
            });
        });

        app.post('/mcp', async (req, res) => {
            const origin = req.headers.origin;

            if (
                origin &&
                ![
                    `http://localhost:${port}`,
                    `http://127.0.0.1:${port}`
                ].includes(origin)
            ) {
                return res.status(403).json({
                    message: 'Origem nao permitida'
                });
            }

            const server = createServer(tools);

            const transport =
                new StreamableHTTPServerTransport({
                    sessionIdGenerator: undefined,
                    enableJsonResponse: true
                });

            res.on('close', () => {
                void transport.close();
                void server.close();
            });

            try {
                await server.connect(transport);

                await transport.handleRequest(
                    req,
                    res,
                    req.body
                );
            } catch (error) {
                console.error('[MCP]', error.message);

                if (!res.headersSent) {
                    res.status(500).json({
                        jsonrpc: '2.0',
                        error: {
                            code: -32603,
                            message: 'Internal server error'
                        },
                        id: null
                    });
                }
            }
        });

        app.all('/mcp', (req, res) => {
            res.set('Allow', 'POST');

            res.status(405).json({
                jsonrpc: '2.0',
                error: {
                    code: -32000,
                    message: 'Method not allowed'
                },
                id: null
            });
        });

        app.listen(port, '0.0.0.0', () => {
            console.error(
                `[MCP] Servidor HTTP iniciado na porta ${port}`
            );
        });
    } catch (error) {
        console.error('[MCP]', error.message);

        process.exit(1);
    }
}

start();