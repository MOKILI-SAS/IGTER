import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { env } from '../config/env.js';

const ALLOWED_SAISINE_MIMES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const MAX_SAISINE_FILE_BYTES = 10 * 1024 * 1024;

export function detectMagicMime(buffer: Buffer): string | null {
  if (buffer.length < 4) return null;
  // %PDF
  if (buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46) {
    return 'application/pdf';
  }
  // JPEG FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG 89 50 4E 47
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return 'image/png';
  }
  return null;
}

export async function savePrivateSaisineAttachment(file: Express.Multer.File): Promise<{
  storedName: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}> {
  if (file.size > MAX_SAISINE_FILE_BYTES) {
    throw new Error(`Le fichier ${file.originalname} depasse 10 Mo.`);
  }

  const realMime = detectMagicMime(file.buffer);
  if (!realMime || !ALLOWED_SAISINE_MIMES.has(realMime) || realMime !== file.mimetype) {
    throw new Error(`Type de fichier invalide ou falsifie pour ${file.originalname}.`);
  }

  await fs.mkdir(env.privateStorageDir, { recursive: true });
  const ext = realMime === 'application/pdf' ? '.pdf' : realMime === 'image/png' ? '.png' : '.jpg';
  const storedName = `${crypto.randomUUID()}${ext}`;
  const targetPath = path.join(env.privateStorageDir, storedName);

  await fs.writeFile(targetPath, file.buffer, { mode: 0o600 });

  return {
    storedName,
    originalName: path.basename(file.originalname),
    mimeType: realMime,
    sizeBytes: file.size,
  };
}

export async function readPrivateSaisineAttachment(storedName: string): Promise<Buffer> {
  const safeName = path.basename(storedName);
  const fullPath = path.join(env.privateStorageDir, safeName);
  return fs.readFile(fullPath);
}

// Compression et redimensionnement automatiques des images televerses dans le back-office (EB-04, EP-02/EP-03)
export async function saveOptimizedMediaImage(file: Express.Multer.File): Promise<{
  filename: string;
  sizeBytes: number;
}> {
  const realMime = detectMagicMime(file.buffer);
  if (realMime !== 'image/jpeg' && realMime !== 'image/png') {
    throw new Error('Seules les images JPG et PNG valides sont acceptees.');
  }

  await fs.mkdir(env.publicUploadDir, { recursive: true });
  const filename = `${crypto.randomUUID()}.webp`;
  const targetPath = path.join(env.publicUploadDir, filename);

  const output = await sharp(file.buffer)
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();

  await fs.writeFile(targetPath, output);
  return { filename, sizeBytes: output.length };
}
