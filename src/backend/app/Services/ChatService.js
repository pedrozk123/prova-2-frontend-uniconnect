import { Message, User } from '../Models/index.js';

export default class ChatService {
    static async send(userId, content) {
        const message = await Message.create({
            userId,
            content
        });

        return Message.findByPk(message.id, {
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'name', 'photo']
            }]
        });
    }

    static async history() {
        const messages = await Message.findAll({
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
}