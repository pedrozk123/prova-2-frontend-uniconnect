import RabbitMQService from './app/Services/RabbitMQService.js';

import loadJobs from './utils/loadJobs.js';

import sequelize from './database/connection.js';

import './app/Models/index.js';

async function start() {
    try {
        const queueArgument = process.argv.find(
            argument => argument.startsWith('--queue=')
        );

        const queue = queueArgument?.split('=')[1];

        if (!queue) {
            throw new Error(
                'Informe a fila usando --queue=<fila>'
            );
        }

        await sequelize.authenticate();

        const jobs = await loadJobs();

        await RabbitMQService.consume(
            queue,
            async payload => {
                const job = jobs.get(payload.job);

                if (!job) {
                    throw new Error(
                        `Job desconhecido: ${payload.job}`
                    );
                }

                console.log(
                    `[WORKER:${queue}] Executando ${job.name}`
                );

                await job.handle(payload.data);

                console.log(
                    `[WORKER:${queue}] Finalizado ${job.name}`
                );
            }
        );

        console.log(
            `[WORKER:${queue}] Aguardando mensagens`
        );
    } catch (error) {
        console.error('[WORKER]', error.message);

        process.exit(1);
    }
}

start();