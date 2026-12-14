import { randomUUID } from 'node:crypto';
import RedisService from '../Services/RedisService.js';

export default class ClearCacheCommand {
    static signature = 'cache:clear';

    static description = 'Invalidar cache de busca';

    static async handle() {
        const redis = await RedisService.connect();

        await redis.set(
            'search:users:version',
            randomUUID()
        );

        console.log('[COMMAND] Cache invalidado');
    }
}