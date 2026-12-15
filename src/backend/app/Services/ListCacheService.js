import { randomUUID } from 'node:crypto';

import RedisService from './RedisService.js';

export default class ListCacheService {
    static async remember(entity, page, limit, loader) {
        const version = await RedisService.get(
            `list:${entity}:version`
        ) || '0';

        const key =
            `list:${entity}:${version}:${page}:${limit}`;

        const cached = await RedisService.get(key);

        if (cached !== null) {
            console.log(`[CACHE HIT] ${key}`);

            return {
                cache: 'HIT',
                data: JSON.parse(cached)
            };
        }

        console.log(`[CACHE MISS] ${key}`);

        const data = await loader();

        await RedisService.set(
            key,
            JSON.stringify(data),
            300
        );

        return {
            cache: 'MISS',
            data
        };
    }

    static async invalidate(entity) {
        const redis = await RedisService.connect();

        await redis.set(
            `list:${entity}:version`,
            randomUUID()
        );

        console.log(
            `[CACHE] Listagem de ${entity} invalidada`
        );
    }
}