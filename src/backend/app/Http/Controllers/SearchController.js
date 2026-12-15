import MetricsService from '../../Services/MetricsService.js';
import { z } from 'zod';

import RedisService from '../../Services/RedisService.js';
import ElasticsearchService from '../../Services/ElasticsearchService.js';

import {
    getPagination,
    paginatedResponse
} from '../../../utils/pagination.js';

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

        const { page, limit, offset } =
            getPagination(req.query);

        if (offset + limit > 10000) {
            return res.status(400).json({
                message: 'Limite de paginacao da busca excedido'
            });
        }

        const version = await RedisService.get(
            'search:users:version'
        ) || '0';

        const key =
            `search:users:paginated:${version}:${page}:${limit}:${query}`;

        const cached = await RedisService.get(key);

        if (cached !== null) {
            MetricsService.cache('search_users', 'HIT');
            console.log(`[CACHE HIT] ${key}`);

            res.set('X-Cache', 'HIT');

            return res.json({
                ...JSON.parse(cached),
                cache: 'HIT'
            });
        }

        MetricsService.cache('search_users', 'MISS');
        console.log(`[CACHE MISS] ${key}`);

        const users =
            await ElasticsearchService.searchUsers(
                query,
                page,
                limit
            );

        const response = paginatedResponse(
            users,
            page,
            limit
        );

        await RedisService.set(
            key,
            JSON.stringify(response),
            300
        );

        res.set('X-Cache', 'MISS');

        return res.json({
            ...response,
            cache: 'MISS'
        });
    }
}
