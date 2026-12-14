import { readdir } from 'node:fs/promises';

export default async function loadCommands() {
    const directory = new URL(
        '../app/Commands/',
        import.meta.url
    );

    const files = await readdir(directory);

    const commands = new Map();

    for (const file of files) {
        if (!file.endsWith('Command.js')) {
            continue;
        }

        const module = await import(
            new URL(file, directory).href
        );

        const command = module.default;

        commands.set(command.signature, command);

        console.log(
            `[LOADER] Command carregado: ${command.signature}`
        );
    }

    return commands;
}