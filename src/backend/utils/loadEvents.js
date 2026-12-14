import { readdir } from 'node:fs/promises';

async function scan(directory) {
    const entries = await readdir(directory, {
        withFileTypes: true
    });

    const events = [];

    for (const entry of entries) {
        if (entry.isDirectory()) {
            const children = await scan(
                new URL(`${entry.name}/`, directory)
            );

            events.push(...children);

            continue;
        }

        if (!entry.name.endsWith('Event.js')) {
            continue;
        }

        const module = await import(
            new URL(entry.name, directory).href
        );

        events.push(module.default);

        console.log(
            `[LOADER] Event carregado: ${module.default.event}`
        );
    }

    return events;
}

export default async function loadEvents() {
    return scan(
        new URL('../app/Events/', import.meta.url)
    );
}