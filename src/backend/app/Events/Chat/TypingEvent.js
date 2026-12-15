import { createEvent } from '../../../utils/event.js';
import ChatService from '../../Services/ChatService.js';
import RabbitMQService from '../../Services/RabbitMQService.js';

export default createEvent({
    event: 'chat:typing',

    handle: async (io, socket, data) => {
        if (typeof data?.isTyping !== 'boolean') {
            return;
        }

        const courseId = socket.data.courseId;

        if (!courseId) {
            return;
        }

        const enrolled = await ChatService.isEnrolled(
            socket.userId,
            courseId
        );

        if (!enrolled) {
            return;
        }

        await RabbitMQService.publishChat({
            event: 'chat:typing',
            courseId,
            data: {
                courseId,
                userId: socket.userId,
                name: socket.userName,
                isTyping: data.isTyping
            }
        });
    }
});