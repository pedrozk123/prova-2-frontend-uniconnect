import { createServer } from 'node:http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

import sequelize from './database/connection.js';
import { User } from './app/Models/index.js';
import loadEvents from './utils/loadEvents.js';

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
            .find(cookie => cookie.startsWith('token='));

        if (!tokenCookie) {
            return next(
                new Error('Autenticacao necessaria')
            );
        }

        const token = decodeURIComponent(
            tokenCookie.slice(6)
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

        io.on('connection', socket => {
            console.log(
                `[WEBSOCKET] Usuario conectado: ${socket.userId}`
            );

            for (const event of events) {
                socket.on(event.event, async data => {
                    try {
                        await event.handle(
                            io,
                            socket,
                            data
                        );
                    } catch (error) {
                        console.error(
                            '[WEBSOCKET]',
                            error.message
                        );

                        socket.emit('chat:error', {
                            message: 'Erro ao processar evento'
                        });
                    }
                });
            }

            socket.on('disconnect', () => {
                console.log(
                    `[WEBSOCKET] Usuario desconectado: ${socket.userId}`
                );
            });
        });

        server.listen(port, '0.0.0.0', () => {
            console.log(
                `[WEBSOCKET] Executando na porta ${port}`
            );
        });
    } catch (error) {
        console.error(
            '[WEBSOCKET]', error.message
        );

        process.exit(1);
    }
}

start();