import sequelize from '../../database/connection.js';

import { migrate } from '../../database/migrate.js';

export default class MigrateCommand {
    static signature = 'migrate';

    static description =
        'Executar migrations pendentes do banco';

    static async handle() {
        await migrate(sequelize);
    }
}