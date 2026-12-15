import { randomUUID } from 'node:crypto';

import { createJob } from '../../utils/job.js';

import ElasticsearchService from '../Services/ElasticsearchService.js';
import RedisService from '../Services/RedisService.js';

export default createJob({
    name: 'SyncElasticJob',

    handle: async payload => {
        await ElasticsearchService.indexUser(payload);

        const redis = await RedisService.connect();

        await redis.set(
            'search:users:version',
            randomUUID()
        );

        console.log(
            `[JOB] Usuario ${payload.id} indexado`
        );

        console.log('[CACHE] Cache de busca invalidado');
    }
});