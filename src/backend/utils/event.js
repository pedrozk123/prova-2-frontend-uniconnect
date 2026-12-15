export function createEvent({ event, handle }) {
    if (typeof event !== 'string' || !event.trim()) {
        throw new Error('Nome do Event invalido');
    }

    if (typeof handle !== 'function') {
        throw new Error('Handler do Event invalido');
    }

    return Object.freeze({
        event,
        handle
    });
}