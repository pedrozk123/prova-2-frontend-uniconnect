import { io } from 'socket.io-client';

const baseURL = 'http://localhost:8080';

async function start() {
    const response = await fetch(
        `${baseURL}/api/auth/login`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: 'pedro@uniconnect.test',
                password: 'Teste@123456'
            })
        }
    );

    if (!response.ok) {
        throw new Error('Falha no login');
    }

    const cookie = response.headers
        .get('set-cookie')
        .split(';')[0];

    const socket = io(baseURL, {
        transports: ['websocket'],
        extraHeaders: {
            Cookie: cookie
        },
        reconnection: false
    });

    const timeout = setTimeout(() => {
        console.error('Tempo limite excedido');
        socket.disconnect();
        process.exit(1);
    }, 10000);

    socket.on('connect', () => {
        console.log('[TESTE] Websocket conectado');

        socket.emit('chat:send', {
            content: 'Primeira mensagem do UniConnect!'
        });
    });

    socket.on('chat:message', message => {
        console.log('[TESTE] Mensagem recebida:');
        console.log(message);

        socket.emit('chat:history');
    });

    socket.on('chat:history', messages => {
        console.log('[TESTE] Historico recebido:');
        console.log(messages);

        clearTimeout(timeout);
        socket.disconnect();
    });

    socket.on('connect_error', error => {
        console.error(error.message);

        clearTimeout(timeout);
        socket.disconnect();
        process.exitCode = 1;
    });
}

start().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});