export function createTool({
    name,
    description,
    inputSchema,
    handle
}) {
    if (
        typeof name !== 'string' ||
        !/^[a-z][a-z0-9_]*$/.test(name)
    ) {
        throw new Error('Nome da Tool invalido');
    }

    if (
        typeof description !== 'string' ||
        !description.trim()
    ) {
        throw new Error('Descricao da Tool invalida');
    }

    if (
        !inputSchema ||
        typeof inputSchema !== 'object' ||
        Array.isArray(inputSchema)
    ) {
        throw new Error('Schema da Tool invalido');
    }

    if (typeof handle !== 'function') {
        throw new Error('Handler da Tool invalido');
    }

    return Object.freeze({
        name,
        description,
        inputSchema,
        handle
    });
}