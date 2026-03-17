import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: string,
  keylen: number,
) => Promise<Buffer>;

export async function hashScrypt(secret: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = await scryptAsync(secret, salt, 64);
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

export async function verifyScrypt(
  secret: string,
  stored: string,
): Promise<boolean> {
  const [algo, salt, hashHex] = stored.split('$');
  if (algo !== 'scrypt' || !salt || !hashHex) return false;

  const derived = await scryptAsync(secret, salt, 64);
  const hash = Buffer.from(hashHex, 'hex');
  if (hash.length !== derived.length) return false;

  return timingSafeEqual(hash, derived);
}
