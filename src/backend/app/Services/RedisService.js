import { createClient } from 'redis';

const client = createClient({
    socket: {
        host: 'redis',
        port: 6379
    },
    password: process.env.REDIS_PASSWORD
});

client.on('error', error => {
    console.error('[REDIS]', error.message);
});

let connecting;

export default class RedisService {
    static async connect() {
        if (connecting) {
            await connecting;
        } else if (!client.isOpen) {
            connecting = client.connect();

            try {
                await connecting;
                console.log('[REDIS] Conectado');
            } finally {
                connecting = null;
            }
        }

        return client;
    }

    static async get(key) {
        const redis = await this.connect();

        return redis.get(key);
    }

    static async set(key, value, ttl = 300) {
        const redis = await this.connect();

        return redis.set(key, value, {
            EX: ttl
        });
    }

    static async del(key) {
        const redis = await this.connect();

        return redis.del(key);
    }

    static async disconnect() {
        if (client.isOpen) {
            await client.quit();
        }
    }
}