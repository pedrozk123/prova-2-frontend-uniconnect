import { DataTypes } from 'sequelize';

export async function up(sequelize) {
    const queryInterface = sequelize.getQueryInterface();

    await sequelize.transaction(async transaction => {
        const columns = await queryInterface.describeTable(
            'messages',
            { transaction }
        );

        if (!columns.courseId) {
            await queryInterface.addColumn(
                'messages',
                'courseId',
                {
                    type: DataTypes.INTEGER,
                    allowNull: true,
                    references: {
                        model: 'courses',
                        key: 'id'
                    },
                    onUpdate: 'CASCADE',
                    onDelete: 'CASCADE'
                },
                { transaction }
            );
        }

        if (!columns.messageKey) {
            await queryInterface.addColumn(
                'messages',
                'messageKey',
                {
                    type: DataTypes.UUID,
                    allowNull: true,
                    unique: true
                },
                { transaction }
            );
        }

        await sequelize.query(
            `CREATE INDEX IF NOT EXISTS messages_course_id_idx
             ON messages ("courseId", id)`,
            { transaction }
        );
    });

    console.log(
        '[MIGRATION] Relacionamento de mensagens atualizado'
    );
}