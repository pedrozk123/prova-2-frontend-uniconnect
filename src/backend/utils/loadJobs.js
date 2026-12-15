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

        if (
            typeof job?.name !== 'string' ||
            typeof job?.handle !== 'function'
        ) {
            throw new Error(`Job invalido: ${file}`);
        }

        if (jobs.has(job.name)) {
            throw new Error(`Job duplicado: ${job.name}`);
        }

        jobs.set(job.name, job);

        console.log(
            `[LOADER] Job carregado: ${job.name}`
        );
    }

    return jobs;
}