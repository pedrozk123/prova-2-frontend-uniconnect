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

export default class RedisService {
    static async connect() {
        if (!client.isOpen) {
            await client.connect();

            console.log('[REDIS] Conectado');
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
}   