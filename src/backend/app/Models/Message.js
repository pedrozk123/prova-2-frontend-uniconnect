import { DataTypes } from 'sequelize';
import sequelize from '../../database/connection.js';

const Message = sequelize.define('Message', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    courseId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    messageKey: {
        type: DataTypes.UUID,
        allowNull: true,
        unique: true
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false
    }
}, {
    tableName: 'messages',
    timestamps: true
});

export default Message;