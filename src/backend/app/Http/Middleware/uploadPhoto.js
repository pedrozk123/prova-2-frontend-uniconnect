import multer from 'multer';

const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif'
];

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
        fields: 0
    },

    fileFilter(req, file, callback) {
        if (!allowedTypes.includes(file.mimetype)) {
            return callback(
                new Error('Formato de imagem invalido')
            );
        }

        callback(null, true);
    }
});

export default function uploadPhoto(req, res, next) {
    upload.single('photo')(req, res, error => {
        if (error) {
            return res.status(
                error.code === 'LIMIT_FILE_SIZE' ? 413 : 400
            ).json({
                message: error.code === 'LIMIT_FILE_SIZE'
                    ? 'A foto deve possuir no maximo 5 MB'
                    : 'Arquivo ou formato invalido'
            });
        }

        next();
    });
}