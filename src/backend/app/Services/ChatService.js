import {
    Message,
    User,
    Enrollment
} from '../Models/index.js';

export default class ChatService {
    static room(courseId) {
        return `course:${courseId}`;
    }

    static async isEnrolled(userId, courseId) {
        const enrollment = await Enrollment.findOne({
            where: {
                userId,
                courseId
            }
        });

        return Boolean(enrollment);
    }

    static async send(payload) {
        const [message] = await Message.findOrCreate({
            where: {
                messageKey: payload.messageKey
            },
            defaults: {
                userId: payload.userId,
                courseId: payload.courseId,
                content: payload.content,
                createdAt: new Date(payload.createdAt)
            }
        });

        return message;
    }

    static async history(courseId) {
        const messages = await Message.findAll({
            where: {
                courseId
            },
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'name', 'photo']
            }],
            order: [['id', 'DESC']],
            limit: 50
        });

        return messages.reverse();
    }

    static async onlineUsers(io, courseId) {
        const sockets = await io
            .in(this.room(courseId))
            .fetchSockets();

        const users = new Map();

        for (const socket of sockets) {
            const user = socket.data.user;

            if (user) {
                users.set(user.id, user);
            }
        }

        return Array.from(users.values());
    }
}