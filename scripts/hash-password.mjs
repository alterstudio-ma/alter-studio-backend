import { randomBytes, pbkdf2Sync } from 'node:crypto';

const password = process.argv[2];
if (!password) {
  console.error('Usage: npm run hash-password -- "a-long-password"');
  process.exit(1);
}
// Cloudflare Workers Web Crypto supports PBKDF2 iteration counts up to 100000.
const iterations = 100000;
const salt = randomBytes(16).toString('base64url');
const hash = pbkdf2Sync(password, salt, iterations, 32, 'sha256').toString('base64url');
console.log(`pbkdf2_sha256$${iterations}$${salt}$${hash}`);
