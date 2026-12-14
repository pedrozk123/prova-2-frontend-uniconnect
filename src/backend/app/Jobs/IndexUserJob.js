import { randomUUID } from 'node:crypto';

import ElasticsearchService from '../Services/ElasticsearchService.js';
import RedisService from '../Services/RedisService.js';

export default class IndexUserJob {
    static async handle(data) {
        await ElasticsearchService.indexUser(data);

        const redis = await RedisService.connect();

        await redis.set(
            'search:users:version',
            randomUUID()
        );

        console.log(
            `[JOB] Usuario ${data.id} indexado no Elasticsearch`
        );

        console.log('[CACHE] Cache de busca invalidado');
    }
}