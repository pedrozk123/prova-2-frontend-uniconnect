import { createJob } from '../../utils/job.js';

import RedisService from '../Services/RedisService.js';

export default createJob({
    name: 'WelcomeUserJob',

    handle: async payload => {
        const notification = {
            userId: payload.id,
            message: `Bem-vindo ao UniConnect, ${payload.name}!`,
            createdAt: new Date().toISOString()
        };

        await RedisService.set(
            `notification:welcome:${payload.id}`,
            JSON.stringify(notification),
            86400
        );

        console.log(
            `[JOB] Notificacao criada para ${payload.name}`
        );
    }
});