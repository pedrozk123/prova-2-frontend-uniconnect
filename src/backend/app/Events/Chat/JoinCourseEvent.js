import { z } from 'zod';

import { createEvent } from '../../../utils/event.js';
import ChatService from '../../Services/ChatService.js';

const schema = z.object({
    courseId: z.number().int().positive()
});

export default createEvent({
    event: 'chat:join',

    handle: async (io, socket, data) => {
        const result = schema.safeParse(data);

        if (!result.success) {
            socket.emit('chat:error', {
                message: 'Curso invalido'
            });

            return;
        }

        const { courseId } = result.data;

        const enrolled = await ChatService.isEnrolled(
            socket.userId,
            courseId
        );

        if (!enrolled) {
            socket.emit('chat:error', {
                message: 'Voce nao esta matriculado neste curso'
            });

            return;
        }

        const previousCourse = socket.data.courseId;

        if (previousCourse) {
            await socket.leave(
                ChatService.room(previousCourse)
            );

            io.to(ChatService.room(previousCourse))
                .emit('chat:online', {
                    courseId: previousCourse,
                    users: await ChatService.onlineUsers(
                        io,
                        previousCourse
                    )
                });
        }

        const room = ChatService.room(courseId);

        await socket.join(room);

        socket.data.courseId = courseId;

        socket.emit('chat:joined', {
            courseId
        });

        const history = await ChatService.history(courseId);

        socket.emit('chat:history', {
            courseId,
            messages: history
        });

        io.to(room).emit('chat:online', {
            courseId,
            users: await ChatService.onlineUsers(
                io,
                courseId
            )
        });

        console.log(
            `[CHAT] Usuario ${socket.userId} entrou no curso ${courseId}`
        );
    }
});