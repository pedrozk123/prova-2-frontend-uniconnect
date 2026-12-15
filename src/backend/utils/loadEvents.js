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

        const event = module.default;

        if (
            typeof event?.name !== 'string' ||
            typeof event?.handle !== 'function'
        ) {
            throw new Error(
                `Event invalido: ${entry.name}`
            );
        }

        events.push(event);
    }

    return events;
}

export default async function loadEvents() {
    const events = await scan(
        new URL('../app/Events/', import.meta.url)
    );

    const names = new Set();

    for (const event of events) {
        if (names.has(event.name)) {
            throw new Error(
                `Event duplicado: ${event.name}`
            );
        }

        names.add(event.name);

        console.log(
            `[LOADER] Event carregado: ${event.name}`
        );
    }

    return events;
}