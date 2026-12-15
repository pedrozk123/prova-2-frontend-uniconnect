import { randomUUID } from 'node:crypto';

import RedisService from '../Services/RedisService.js';
import ListCacheService from '../Services/ListCacheService.js';

export default class ClearCacheCommand {
    static signature = 'cache:clear';

    static description =
        'Invalidar caches de busca e listagens';

    static async handle() {
        const redis = await RedisService.connect();

        await redis.set(
            'search:users:version',
            randomUUID()
        );

        await ListCacheService.invalidate('users');
        await ListCacheService.invalidate('courses');

        console.log(
            '[COMMAND] Caches da aplicacao invalidados'
        );
    }
}