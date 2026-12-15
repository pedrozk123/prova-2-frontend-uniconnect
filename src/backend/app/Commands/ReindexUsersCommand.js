import { User } from '../Models/index.js';

import RabbitMQService from '../Services/RabbitMQService.js';

export default class ReindexUsersCommand {
    static signature = 'reindex';

    static description =
        'Despachar Jobs de reindexacao de usuarios';

    static async handle() {
        const users = await User.findAll({
            attributes: ['id', 'name', 'photo']
        });

        for (const user of users) {
            await RabbitMQService.publish(
                'SyncElasticJob',
                {
                    id: user.id,
                    name: user.name,
                    photo: user.photo
                }
            );
        }

        console.log(
            `[COMMAND] ${users.length} Jobs publicados`
        );
    }
}