export default class TypingEvent {
    static event = 'chat:typing';

    static async handle(io, socket, data) {
        if (typeof data?.isTyping !== 'boolean') {
            return;
        }

        socket.broadcast.emit('chat:typing', {
            userId: socket.userId,
            name: socket.userName,
            isTyping: data.isTyping
        });
    }
}