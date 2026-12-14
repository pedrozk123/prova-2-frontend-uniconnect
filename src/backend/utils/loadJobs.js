import { readdir } from 'node:fs/promises';

export default async function loadJobs() {
    const directory = new URL(
        '../app/Jobs/',
        import.meta.url
    );

    const files = await readdir(directory);

    const jobs = new Map();

    for (const file of files) {
        if (!file.endsWith('Job.js')) {
            continue;
        }

        const module = await import(
            new URL(file, directory).href
        );

        const job = module.default;
        const name = file.replace('.js', '');

        jobs.set(name, job);

        console.log(`[LOADER] Job carregado: ${name}`);
    }

    return jobs;
}