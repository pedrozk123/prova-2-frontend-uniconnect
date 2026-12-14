import RabbitMQService from './app/Services/RabbitMQService.js';
import loadJobs from './utils/loadJobs.js';

async function start() {
    try {
        const jobs = await loadJobs();

        await RabbitMQService.consume(async payload => {
            const job = jobs.get(payload.job);

            if (!job) {
                throw new Error(
                    `Job desconhecido: ${payload.job}`
                );
            }

            console.log(
                `[WORKER] Executando ${payload.job}`
            );

            await job.handle(payload.data);

            console.log(
                `[WORKER] Finalizado ${payload.job}`
            );
        });

        console.log('[WORKER] Aguardando mensagens');
    } catch (error) {
        console.error('[WORKER]', error.message);

        process.exit(1);
    }
}

start();