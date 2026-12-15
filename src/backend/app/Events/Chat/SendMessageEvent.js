import { randomUUID } from 'node:crypto';
import { z } from 'zod';

import { createEvent } from '../../../utils/event.js';
import ChatService from '../../Services/ChatService.js';
import RabbitMQService from '../../Services/RabbitMQService.js';

const schema = z.object({
    content: z.string().trim().min(1).max(2000)
});

export default createEvent({
    event: 'chat:message',

    handle: async (io, socket, data) => {
        const result = schema.safeParse(data);

        if (!result.success) {
            socket.emit('chat:error', {
                message: 'Mensagem invalida'
            });

            return;
        }

        const courseId = socket.data.courseId;

        if (!courseId) {
            socket.emit('chat:error', {
                message: 'Selecione um curso'
            });

            return;
        }

        const enrolled = await ChatService.isEnrolled(
            socket.userId,
            courseId
        );

        if (!enrolled) {
            await socket.leave(
                ChatService.room(courseId)
            );

            socket.data.courseId = null;

            socket.emit('chat:error', {
                message: 'Matricula necessaria'
            });

            return;
        }

        const message = {
            messageKey: randomUUID(),
            userId: socket.userId,
            courseId,
            content: result.data.content,
            createdAt: new Date().toISOString(),
            user: socket.data.user
        };

        await RabbitMQService.publish(
            'SaveMessageJob',
            message
        );

        await RabbitMQService.publishChat({
            event: 'chat:message',
            courseId,
            data: message
        });

        console.log(
            `[CHAT] Mensagem publicada no curso ${courseId}`
        );
    }
});