export function createJob({ name, handle }) {
    if (typeof name !== 'string' || !name.trim()) {
        throw new Error('Job precisa de um nome valido');
    }

    if (typeof handle !== 'function') {
        throw new Error('Job precisa de um handle valido');
    }

    return Object.freeze({
        name,
        handle
    });
}