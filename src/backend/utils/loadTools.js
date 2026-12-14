import { readdir } from 'node:fs/promises';

export default async function loadTools() {
    const directory = new URL(
        '../app/Tools/',
        import.meta.url
    );

    const files = await readdir(directory);

    const tools = [];

    for (const file of files) {
        if (!file.endsWith('Tool.js')) {
            continue;
        }

        const module = await import(
            new URL(file, directory).href
        );

        tools.push(module.default);
    }

    return tools;
}