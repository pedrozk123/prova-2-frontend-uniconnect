import { z } from 'zod';
import ChatService from '../../Services/ChatService.js';

const messageSchema = z.object({
    content: z.string().trim().min(1).max(2000)
});

export default class SendMessageEvent {
    static event = 'chat:send';

    static async handle(io, socket, data) {
        const result = messageSchema.safeParse(data);

        if (!result.success) {
            socket.emit('chat:error', {
                message: 'Mensagem invalida'
            });

            return;
        }

        const message = await ChatService.send(
            socket.userId,
            result.data.content
        );

        io.emit('chat:message', message);

        console.log(
            `[CHAT] Mensagem ${message.id} enviada`
        );
    }
}