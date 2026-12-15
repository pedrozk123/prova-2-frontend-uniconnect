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
            typeof event?.event !== 'string' ||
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
        if (names.has(event.event)) {
            throw new Error(
                `Event duplicado: ${event.event}`
            );
        }

        names.add(event.event);

        console.log(
            `[LOADER] Event carregado: ${event.event}`
        );
    }

    return events;
}