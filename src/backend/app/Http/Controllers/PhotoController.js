import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink, access } from 'node:fs/promises';
import path from 'node:path';

import { User } from '../../Models/index.js';
import RabbitMQService from '../../Services/RabbitMQService.js';
import ListCacheService from '../../Services/ListCacheService.js';

const uploadDirectory = '/app/uploads';

function detectExtension(buffer) {
    if (
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
    ) {
        return 'jpg';
    }

    if (
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(
            Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
        )
    ) {
        return 'png';
    }

    if (
        buffer.length >= 12 &&
        buffer.toString('ascii', 0, 4) === 'RIFF' &&
        buffer.toString('ascii', 8, 12) === 'WEBP'
    ) {
        return 'webp';
    }

    if (
        buffer.length >= 6 &&
        ['GIF87a', 'GIF89a'].includes(
            buffer.toString('ascii', 0, 6)
        )
    ) {
        return 'gif';
    }

    return null;
}

export default class PhotoController {
    static async store(req, res) {
        if (!req.file) {
            return res.status(400).json({
                message: 'Nenhuma foto enviada'
            });
        }

        const extension = detectExtension(req.file.buffer);

        if (!extension) {
            return res.status(400).json({
                message: 'Conteudo de imagem invalido'
            });
        }

        const originalExtension = path
            .extname(req.file.originalname)
            .slice(1)
            .toLowerCase();

        const normalizedExtension =
            originalExtension === 'jpeg'
                ? 'jpg'
                : originalExtension;

        if (normalizedExtension !== extension) {
            return res.status(400).json({
                message: 'Extensao de imagem invalida'
            });
        }

        const user = await User.findByPk(req.userId);

        if (!user) {
            return res.status(404).json({
                message: 'Usuario nao encontrado'
            });
        }

        await mkdir(uploadDirectory, {
            recursive: true
        });

        const filename = `${randomUUID()}.${extension}`;

        const filepath = path.join(
            uploadDirectory,
            filename
        );

        await writeFile(filepath, req.file.buffer, {
            flag: 'wx'
        });

        try {
            await user.update({
                photo: `/api/uploads/${filename}`
            });
        } catch (error) {
            await unlink(filepath).catch(() => {});
            throw error;
        }

        // Invalidar cache da listagem de usuarios
        await ListCacheService.invalidate('users')
            .catch(error => {
                console.error(
                    '[CACHE] Falha na invalidacao:',
                    error.message
                );
            });

        // Sincronizar foto com o Elasticsearch
        try {
            await RabbitMQService.publish(
                'SyncElasticJob',
                {
                    id: user.id,
                    name: user.name,
                    photo: user.photo
                }
            );
        } catch (error) {
            console.error(
                '[PHOTO] Falha ao publicar Job:',
                error.message
            );
        }

        return res.json(user);
    }

    static async show(req, res) {
        const filename = req.params.filename;

        const validFilename =
            /^[a-f0-9-]{36}\.(jpg|jpeg|png|gif|webp)$/i;

        if (!validFilename.test(filename)) {
            return res.status(400).json({
                message: 'Nome de arquivo invalido'
            });
        }

        const user = await User.findOne({
            where: {
                photo: `/api/uploads/${filename}`
            },
            attributes: ['id']
        });

        if (!user) {
            return res.status(404).json({
                message: 'Foto nao encontrada'
            });
        }

        const filepath = path.join(
            uploadDirectory,
            filename
        );

        try {
            await access(filepath);
        } catch {
            return res.status(404).json({
                message: 'Foto nao encontrada'
            });
        }

        res.set('Cache-Control', 'private, no-store');

        return res.sendFile(filepath);
    }
}