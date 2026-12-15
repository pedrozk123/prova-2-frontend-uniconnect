import sequelize from './database/connection.js';
import './app/Models/index.js';

import loadCommands from './utils/loadCommands.js';

import RedisService from './app/Services/RedisService.js';
import RabbitMQService from './app/Services/RabbitMQService.js';

async function start() {
    try {
        const commands = await loadCommands();

        const signature = process.argv[2];

        if (!signature || signature === 'list') {
            console.log('\nCommands disponiveis:\n');

            for (const command of commands.values()) {
                console.log(
                    `${command.signature} - ${command.description}`
                );
            }

            return;
        }

        const command = commands.get(signature);

        if (!command) {
            throw new Error(
                `Command desconhecido: ${signature}`
            );
        }

        await sequelize.authenticate();

        console.log(
            `[COMMAND] Executando ${signature}`
        );

        await command.handle();

        console.log('[COMMAND] Execucao finalizada');
    } catch (error) {
        console.error('[COMMAND]', error.message);

        process.exitCode = 1;
    } finally {
        const results = await Promise.allSettled([
            sequelize.close(),
            RedisService.disconnect(),
            RabbitMQService.disconnect()
        ]);

        for (const result of results) {
            if (result.status === 'rejected') {
                console.error(
                    '[COMMAND] Erro ao encerrar conexao:',
                    result.reason
                );

                process.exitCode = 1;
            }
        }
    }
}

start();