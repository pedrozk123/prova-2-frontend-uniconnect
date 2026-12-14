import { z } from 'zod';

import RedisService from '../../Services/RedisService.js';
import ElasticsearchService from '../../Services/ElasticsearchService.js';

const searchSchema = z.string().trim().min(2).max(120);

export default class SearchController {
    static async users(req, res) {
        const result = searchSchema.safeParse(req.query.q);

        if (!result.success) {
            return res.status(400).json({
                message: 'Informe um termo de busca valido'
            });
        }

        const query = result.data.toLowerCase();

        const version = await RedisService.get(
            'search:users:version'
        ) || '0';

        const key = `search:users:${version}:${query}`;

        const cached = await RedisService.get(key);

        if (cached !== null) {
            console.log(`[CACHE HIT] ${key}`);

            res.set('X-Cache', 'HIT');

            return res.json({
                cache: 'HIT',
                data: JSON.parse(cached)
            });
        }

        console.log(`[CACHE MISS] ${key}`);

        const users =
            await ElasticsearchService.searchUsers(query);

        await RedisService.set(
            key,
            JSON.stringify(users),
            300
        );

        res.set('X-Cache', 'MISS');

        return res.json({
            cache: 'MISS',
            data: users
        });
    }
}