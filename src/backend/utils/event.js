export function createEvent({ name, handle }) {
    if (typeof name !== 'string' || !name.trim()) {
        throw new Error('Nome do Event invalido');
    }

    if (typeof handle !== 'function') {
        throw new Error('Handler do Event invalido');
    }

    return Object.freeze({
        name,
        handle
    });
}