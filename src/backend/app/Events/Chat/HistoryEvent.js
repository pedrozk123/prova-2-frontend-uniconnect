import ChatService from '../../Services/ChatService.js';

export default class HistoryEvent {
    static event = 'chat:history';

    static async handle(io, socket) {
        const messages = await ChatService.history();

        socket.emit('chat:history', messages);
    }
}