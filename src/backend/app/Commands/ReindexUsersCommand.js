import { User } from '../Models/index.js';
import IndexUserJob from '../Jobs/IndexUserJob.js';

export default class ReindexUsersCommand {
    static signature = 'users:reindex';

    static description = 'Reindexar usuarios no Elasticsearch';

    static async handle() {
        const users = await User.findAll({
            attributes: ['id', 'name', 'photo']
        });

        for (const user of users) {
            await IndexUserJob.handle(user);
        }

        console.log(
            `[COMMAND] ${users.length} usuarios reindexados`
        );
    }
}