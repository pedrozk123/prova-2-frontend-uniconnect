import RedisService from '../Services/RedisService.js';

export default class WelcomeUserJob {
    static async handle(data) {
        const notification = {
            userId: data.id,
            message: `Bem-vindo ao UniConnect, ${data.name}!`,
            createdAt: new Date().toISOString()
        };

        await RedisService.set(
            `notification:welcome:${data.id}`,
            JSON.stringify(notification),
            86400
        );

        console.log(
            `[JOB] Notificacao criada para ${data.name}`
        );
    }
}