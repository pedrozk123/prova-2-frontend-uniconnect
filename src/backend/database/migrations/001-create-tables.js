import { DataTypes } from 'sequelize';

function id() {
    return {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    };
}

function timestamps() {
    return {
        createdAt: {
            type: DataTypes.DATE,
            allowNull: false
        },
        updatedAt: {
            type: DataTypes.DATE,
            allowNull: false
        }
    };
}

function foreignKey(table) {
    return {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: table,
            key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
    };
}

export async function up(sequelize) {
    const queryInterface = sequelize.getQueryInterface();

    await sequelize.transaction(async transaction => {
        const options = { transaction };

        const tables = await queryInterface.showAllTables(
            options
        );

        async function createTable(name, columns) {
            if (tables.includes(name)) {
                console.log(
                    `[MIGRATION] Tabela ${name} ja existe`
                );

                return;
            }

            await queryInterface.createTable(
                name,
                columns,
                options
            );

            console.log(
                `[MIGRATION] Tabela ${name} criada`
            );
        }

        await createTable('users', {
            id: id(),

            name: {
                type: DataTypes.STRING(120),
                allowNull: false
            },

            email: {
                type: DataTypes.STRING(150),
                allowNull: false,
                unique: true
            },

            passwordHash: {
                type: DataTypes.STRING,
                allowNull: false
            },

            photo: {
                type: DataTypes.STRING,
                allowNull: true
            },

            ...timestamps()
        });

        await createTable('courses', {
            id: id(),

            name: {
                type: DataTypes.STRING(120),
                allowNull: false
            },

            description: {
                type: DataTypes.TEXT,
                allowNull: false
            },

            ...timestamps()
        });

        await createTable('addresses', {
            id: id(),

            userId: foreignKey('users'),

            street: {
                type: DataTypes.STRING,
                allowNull: false
            },

            number: {
                type: DataTypes.STRING(20),
                allowNull: false
            },

            city: {
                type: DataTypes.STRING,
                allowNull: false
            },

            state: {
                type: DataTypes.STRING(2),
                allowNull: false
            },

            zipCode: {
                type: DataTypes.STRING(9),
                allowNull: false
            },

            ...timestamps()
        });

        await createTable('enrollments', {
            id: id(),

            userId: foreignKey('users'),

            courseId: foreignKey('courses'),

            ...timestamps()
        });

        await sequelize.query(
            `CREATE UNIQUE INDEX IF NOT EXISTS
             enrollments_user_id_course_id
             ON enrollments ("userId", "courseId")`,
            options
        );

        await createTable('messages', {
            id: id(),

            userId: foreignKey('users'),

            content: {
                type: DataTypes.TEXT,
                allowNull: false
            },

            ...timestamps()
        });
    });

    console.log('[MIGRATION] Estrutura inicial concluida');
}