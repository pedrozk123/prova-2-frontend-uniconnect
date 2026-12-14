import amqp from 'amqplib';

const queue = 'uniconnect.jobs';

let connection;
let channel;

export default class RabbitMQService {
    static async connect() {
        if (channel) {
            return channel;
        }

        const user = encodeURIComponent(
            process.env.RABBITMQ_DEFAULT_USER
        );

        const password = encodeURIComponent(
            process.env.RABBITMQ_DEFAULT_PASS
        );

        connection = await amqp.connect(
            `amqp://${user}:${password}@rabbitmq:5672`
        );

        connection.on('error', error => {
            console.error('[RABBITMQ]', error.message);
        });

        connection.on('close', () => {
            console.error('[RABBITMQ] Conexao encerrada');
            process.exit(1);
        });

        channel = await connection.createConfirmChannel();

        await channel.assertQueue(queue, {
            durable: true
        });

        console.log('[RABBITMQ] Conectado');

        return channel;
    }

    static async publish(job, data) {
        const currentChannel = await this.connect();

        const message = JSON.stringify({
            job,
            data
        });

        currentChannel.sendToQueue(
            queue,
            Buffer.from(message),
            {
                persistent: true,
                contentType: 'application/json'
            }
        );

        await currentChannel.waitForConfirms();

        console.log(`[RABBITMQ] Job publicado: ${job}`);
    }

    static async consume(handler) {
        const currentChannel = await this.connect();

        await currentChannel.prefetch(1);

        await currentChannel.consume(queue, async message => {
            if (!message) {
                return;
            }

            try {
                const payload = JSON.parse(
                    message.content.toString()
                );

                await handler(payload);

                currentChannel.ack(message);
            } catch (error) {
                console.error('[WORKER]', error.message);

                currentChannel.nack(message, false, false);
            }
        });
    }
}