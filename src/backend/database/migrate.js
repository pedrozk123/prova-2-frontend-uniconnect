import { readdir } from 'node:fs/promises';

export async function migrate(sequelize) {
    const directory = new URL(
        './migrations/',
        import.meta.url
    );

    await sequelize.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            name VARCHAR(255) PRIMARY KEY,
            executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
    `);

    const [rows] = await sequelize.query(
        'SELECT name FROM schema_migrations'
    );

    const executed = new Set(
        rows.map(row => row.name)
    );

    const files = (await readdir(directory))
        .filter(file => file.endsWith('.js'))
        .sort();

    let count = 0;

    for (const file of files) {
        if (executed.has(file)) {
            console.log(
                `[MIGRATION] ${file} ja executada`
            );

            continue;
        }

        const migration = await import(
            new URL(file, directory).href
        );

        if (typeof migration.up !== 'function') {
            throw new Error(
                `Migration invalida: ${file}`
            );
        }

        console.log(
            `[MIGRATION] Executando ${file}`
        );

        await migration.up(sequelize);

        await sequelize.query(
            `INSERT INTO schema_migrations (name)
             VALUES (:name)`,
            {
                replacements: {
                    name: file
                }
            }
        );

        count++;
    }

    console.log(
        `[MIGRATION] ${count} migrations executadas`
    );
}