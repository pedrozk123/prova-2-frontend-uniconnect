import User from './User.js';
import Address from './Address.js';
import Course from './Course.js';
import Enrollment from './Enrollment.js';
import Message from './Message.js';

// Relacionamento 1:N
User.hasMany(Address, {
    foreignKey: 'userId',
    as: 'addresses',
    onDelete: 'CASCADE'
});

Address.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
});

// Relacionamento N:N
User.belongsToMany(Course, {
    through: Enrollment,
    foreignKey: 'userId',
    otherKey: 'courseId',
    as: 'courses'
});

Course.belongsToMany(User, {
    through: Enrollment,
    foreignKey: 'courseId',
    otherKey: 'userId',
    as: 'students'
});

// Usuario e mensagens: 1:N
User.hasMany(Message, {
    foreignKey: 'userId',
    as: 'messages',
    onDelete: 'CASCADE'
});

Message.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
});

// Curso e mensagens: 1:N
Course.hasMany(Message, {
    foreignKey: 'courseId',
    as: 'messages',
    onDelete: 'CASCADE'
});

Message.belongsTo(Course, {
    foreignKey: 'courseId',
    as: 'course'
});

export {
    User,
    Address,
    Course,
    Enrollment,
    Message
};