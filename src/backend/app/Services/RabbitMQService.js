import MetricsService from './MetricsService.js';
import amqp from 'amqplib';

const queues = Object.freeze({
    SaveMessageJob: 'save-message',
    SyncElasticJob: 'sync-elastic',
    WelcomeUserJob: 'sync-elastic'
});

const CHAT_EXCHANGE = 'chat.messages';

const state = {
    channelPromise: null,
    connection: null,
    closing: false
};

export default class RabbitMQService {
    static async connect() {
        if (!state.channelPromise) {
            state.channelPromise = this.openChannel()
                .catch(error => {
                    state.channelPromise = null;
                    throw error;
                });
        }

        return state.channelPromise;
    }

    static async openChannel() {
        const user = encodeURIComponent(
            process.env.RABBITMQ_DEFAULT_USER
        );

        const password = encodeURIComponent(
            process.env.RABBITMQ_DEFAULT_PASS
        );

        const connection = await amqp.connect(
            `amqp://${user}:${password}@rabbitmq:5672`
        );

        state.connection = connection;

        connection.on('error', error => {
            console.error('[RABBITMQ]', error.message);
        });

        connection.on('close', () => {
            if (!state.closing) {
                console.error('[RABBITMQ] Conexao encerrada');
                process.exit(1);
            }
        });

        const channel = await connection.createConfirmChannel();

        channel.on('error', error => {
            console.error('[RABBITMQ]', error.message);
        });

        channel.on('close', () => {
            if (!state.closing) {
                process.exit(1);
            }
        });

        for (const queue of new Set(Object.values(queues))) {
            await channel.assertQueue(queue, {
                durable: true
            });
        }

        await channel.assertExchange(
            CHAT_EXCHANGE,
            'fanout',
            {
                durable: true
            }
        );

        console.log('[RABBITMQ] Conectado');
        console.log('[RABBITMQ] Exchange fanout configurado');

        return channel;
    }

    static async publish(job, data) {
        const queue = queues[job];

        if (!queue) {
            throw new Error(`Job sem fila: ${job}`);
        }

        const channel = await this.connect();

        channel.sendToQueue(
            queue,
            Buffer.from(JSON.stringify({
                job,
                data
            })),
            {
                persistent: true,
                contentType: 'application/json'
            }
        );

        await channel.waitForConfirms();
        MetricsService.published(queue, job);

        console.log(
            `[RABBITMQ] ${job} publicado em ${queue}`
        );
    }

    static async consume(queue, handler) {
        if (!Object.values(queues).includes(queue)) {
            throw new Error(`Fila invalida: ${queue}`);
        }

        const channel = await this.connect();

        await MetricsService.listen();
        await channel.prefetch(1);

        await channel.consume(queue, async message => {
            if (!message) {
                return;
            }

            const finish = MetricsService.startJob(queue);
            try {
                const payload = JSON.parse(
                    message.content.toString()
                );

                if (queues[payload.job] !== queue) {
                    throw new Error('Job na fila incorreta');
                }

                await handler(payload);

                channel.ack(message);
                finish('success');
            } catch (error) {
                console.error(
                    `[WORKER:${queue}]`,
                    error.message
                );

                channel.nack(message, false, false);
                finish('failure');
            }
        });
    }

    static async publishChat(data) {
        const channel = await this.connect();

        channel.publish(
            CHAT_EXCHANGE,
            '',
            Buffer.from(JSON.stringify(data)),
            {
                contentType: 'application/json'
            }
        );

        await channel.waitForConfirms();

        console.log('[RABBITMQ] Evento de chat publicado');
    }

    static async consumeChat(handler) {
        await MetricsService.listen();
        const channel = await this.connect();

        const { queue } = await channel.assertQueue('', {
            durable: false,
            exclusive: true,
            autoDelete: true
        });

        await channel.bindQueue(
            queue,
            CHAT_EXCHANGE,
            ''
        );

        await channel.consume(queue, async message => {
            if (!message) {
                return;
            }

            try {
                const payload = JSON.parse(
                    message.content.toString()
                );

                await handler(payload);

                channel.ack(message);
            } catch (error) {
                console.error(
                    '[RABBITMQ:CHAT]',
                    error.message
                );

                channel.nack(message, false, false);
            }
        });

        console.log(
            `[RABBITMQ] Fila dinamica criada: ${queue}`
        );
    }

    static async disconnect() {
        state.closing = true;

        try {
            if (state.connection) {
                await state.connection.close();
            }
        } finally {
            state.connection = null;
            state.channelPromise = null;
            state.closing = false;
        }
    }
}
