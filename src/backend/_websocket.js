import { createServer } from 'node:http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

import sequelize from './database/connection.js';
import { User } from './app/Models/index.js';

import loadEvents from './utils/loadEvents.js';
import ChatService from './app/Services/ChatService.js';
import RabbitMQService from './app/Services/RabbitMQService.js';

const port = Number(
    process.env.WEBSOCKET_PORT || 3002
);

const server = createServer();

const io = new Server(server, {
    maxHttpBufferSize: 10000
});

io.use(async (socket, next) => {
    try {
        const cookies =
            socket.handshake.headers.cookie || '';

        const tokenCookie = cookies
            .split(';')
            .map(cookie => cookie.trim())
            .find(cookie =>
                cookie.startsWith('auth_token=')
            );

        if (!tokenCookie) {
            return next(
                new Error('Autenticacao necessaria')
            );
        }

        const token = decodeURIComponent(
            tokenCookie.slice('auth_token='.length)
        );

        const payload = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        const user = await User.findByPk(
            Number(payload.sub)
        );

        if (!user) {
            return next(
                new Error('Usuario nao encontrado')
            );
        }

        socket.userId = user.id;
        socket.userName = user.name;

        socket.data.user = {
            id: user.id,
            name: user.name,
            photo: user.photo
        };

        socket.data.courseId = null;

        return next();
    } catch {
        return next(
            new Error('Token invalido')
        );
    }
});

async function start() {
    try {
        await sequelize.authenticate();

        const events = await loadEvents();

        await RabbitMQService.consumeChat(
            async payload => {
                const { event, courseId, data } = payload;

                if (
                    !Number.isInteger(courseId) ||
                    courseId <= 0
                ) {
                    return;
                }

                if (![
                    'chat:message',
                    'chat:typing'
                ].includes(event)) {
                    return;
                }

                const sockets = await io
                    .in(ChatService.room(courseId))
                    .fetchSockets();

                for (const socket of sockets) {
                    const enrolled =
                        await ChatService.isEnrolled(
                            socket.data.user.id,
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

                        continue;
                    }

                    if (
                        event === 'chat:typing' &&
                        socket.data.user.id === data.userId
                    ) {
                        continue;
                    }

                    socket.emit(event, data);
                }
            }
        );

        io.on('connection', socket => {
            console.log(
                `[WEBSOCKET] Usuario conectado: ${socket.userId}`
            );

            let pending = Promise.resolve();

            for (const event of events) {
                socket.on(event.event, data => {
                    pending = pending.then(async () => {
                        if (!socket.connected) {
                            return;
                        }

                        await event.handle(
                            io,
                            socket,
                            data
                        );
                    }).catch(error => {
                        console.error(
                            '[WEBSOCKET]',
                            error.message
                        );

                        socket.emit('chat:error', {
                            message: 'Erro ao processar evento'
                        });
                    });
                });
            }

            socket.on('disconnect', async () => {
                try {
                    const courseId = socket.data.courseId;

                    if (courseId) {
                        io.to(ChatService.room(courseId))
                            .emit('chat:online', {
                                courseId,
                                users: await ChatService.onlineUsers(
                                    io,
                                    courseId
                                )
                            });
                    }

                    console.log(
                        `[WEBSOCKET] Usuario desconectado: ${socket.userId}`
                    );
                } catch (error) {
                    console.error(
                        '[WEBSOCKET]',
                        error.message
                    );
                }
            });
        });

        server.listen(port, '0.0.0.0', () => {
            console.log(
                `[WEBSOCKET] Executando na porta ${port}`
            );
        });
    } catch (error) {
        console.error(
            '[WEBSOCKET]',
            error.message
        );

        process.exit(1);
    }
}

start();