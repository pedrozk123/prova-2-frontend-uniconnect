import { DataTypes } from 'sequelize';
import sequelize from '../../database/connection.js';

const Address = sequelize.define('Address', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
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
    }
}, {
    tableName: 'addresses',
    timestamps: true
});

export default Address;