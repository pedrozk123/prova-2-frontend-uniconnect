import { randomUUID } from 'node:crypto';

import { createJob } from '../../utils/job.js';

import { User } from '../Models/index.js';
import ElasticsearchService from '../Services/ElasticsearchService.js';
import RedisService from '../Services/RedisService.js';

export default createJob({
    name: 'SyncElasticJob',

    handle: async payload => {
        const user = await User.findByPk(payload.id, {
            attributes: ['id', 'name', 'photo']
        });

        if (user) {
            await ElasticsearchService.indexUser(user);

            console.log(
                `[JOB] Usuario ${payload.id} indexado`
            );
        } else {
            await ElasticsearchService.deleteUser(payload.id);

            console.log(
                `[JOB] Usuario ${payload.id} removido do indice`
            );
        }

        const redis = await RedisService.connect();

        await redis.set(
            'search:users:version',
            randomUUID()
        );

        console.log('[CACHE] Cache de busca invalidado');
    }
});