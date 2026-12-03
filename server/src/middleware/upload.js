import multer from 'multer';
import path from 'path';
import fs from 'fs';
const uploadDirectory = path.resolve('uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });
const storage = multer.diskStorage({ destination: uploadDirectory, filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`) });
const allowed = ['image/jpeg', 'image/png', 'image/webp'];
export const uploadImage = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (req, file, cb) => cb(null, allowed.includes(file.mimetype)) }).single('image');
