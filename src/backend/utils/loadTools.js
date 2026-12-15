import { readdir } from 'node:fs/promises';

export default async function loadTools() {
    const directory = new URL(
        '../app/Tools/',
        import.meta.url
    );

    const files = await readdir(directory);

    const tools = [];
    const names = new Set();

    for (const file of files.sort()) {
        if (!file.endsWith('Tool.js')) {
            continue;
        }

        const module = await import(
            new URL(file, directory).href
        );

        const tool = module.default;

        if (
            typeof tool?.name !== 'string' ||
            typeof tool?.description !== 'string' ||
            !tool?.inputSchema ||
            typeof tool?.handle !== 'function'
        ) {
            throw new Error(`Tool invalida: ${file}`);
        }

        if (names.has(tool.name)) {
            throw new Error(
                `Tool duplicada: ${tool.name}`
            );
        }

        names.add(tool.name);
        tools.push(tool);

        console.error(
            `[LOADER] Tool carregada: ${tool.name}`
        );
    }

    return tools;
}