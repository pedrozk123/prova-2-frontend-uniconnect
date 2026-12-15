import { z } from 'zod';
import { Address } from '../../Models/index.js';

import {
    getPagination,
    paginatedResponse
} from '../../../utils/pagination.js';

const addressSchema = z.object({
    street: z.string().trim().min(3).max(255),
    number: z.string().trim().min(1).max(20),
    city: z.string().trim().min(2).max(255),
    state: z.string().trim().length(2),
    zipCode: z.string().regex(/^\d{5}-?\d{3}$/)
});

export default class AddressController {
    static async index(req, res) {
        const { page, limit, offset } = getPagination(req.query);

        const result = await Address.findAndCountAll({
            where: { userId: req.userId },
            limit,
            offset,
            order: [['id', 'ASC']]
        });

        return res.json(
            paginatedResponse(result, page, limit)
        );
    }

    static async store(req, res) {
        const result = addressSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: 'Endereco invalido'
            });
        }

        const address = await Address.create({
            ...result.data,
            userId: req.userId
        });

        return res.status(201).json(address);
    }

    static async update(req, res) {
        const result = addressSchema.partial().safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: 'Endereco invalido'
            });
        }

        const address = await Address.findOne({
            where: {
                id: req.params.id,
                userId: req.userId
            }
        });

        if (!address) {
            return res.status(404).json({
                message: 'Endereco nao encontrado'
            });
        }

        await address.update(result.data);

        return res.json(address);
    }

    static async destroy(req, res) {
        const address = await Address.findOne({
            where: {
                id: req.params.id,
                userId: req.userId
            }
        });

        if (!address) {
            return res.status(404).json({
                message: 'Endereco nao encontrado'
            });
        }

        await address.destroy();

        return res.status(204).send();
    }
}