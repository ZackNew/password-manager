import CryptoJS from 'crypto-js';

export interface PasswordOptions {
  length: number;
  excludeAmbiguous?: boolean;
}

export interface Platform {
  name: string;
  version?: string;
  length: number;
  excludeAmbiguous: boolean;
}

/**
 * Generate a deterministic password for a platform
 * Same inputs = same output (always)
 */
export function generatePassword(
  masterPassword: string,
  platform: Platform
): string {
  // Create unique input for this platform
  const platformKey = platform.version 
    ? `${platform.name}-${platform.version}`
    : platform.name;

  // Generate HMAC hash
  const hash = CryptoJS.HmacSHA256(platformKey, masterPassword).toString();

  // Character sets
  const uppercase = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lowercase = 'abcdefghijkmnopqrstuvwxyz';
  const numbers = '23456789';
  const symbols = '!@#$%^&*';

  // If exclude ambiguous
  const upper = platform.excludeAmbiguous ? uppercase : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower = platform.excludeAmbiguous ? lowercase : 'abcdefghijklmnopqrstuvwxyz';
  const nums = platform.excludeAmbiguous ? numbers : '0123456789';

  const allChars = upper + lower + nums + symbols;

  // Convert hash to password
  let password = '';
  
  // Ensure at least one of each type
  password += upper[parseInt(hash.substring(0, 8), 16) % upper.length];
  password += lower[parseInt(hash.substring(8, 16), 16) % lower.length];
  password += nums[parseInt(hash.substring(16, 24), 16) % nums.length];
  password += symbols[parseInt(hash.substring(24, 32), 16) % symbols.length];

  // Fill remaining length
  for (let i = 4; i < platform.length; i++) {
    const start = (i * 8) % (hash.length - 8);
    const hexChunk = hash.substring(start, start + 8);
    const index = parseInt(hexChunk, 16) % allChars.length;
    password += allChars[index];
  }

  // Shuffle deterministically using hash
  password = shuffleString(password, hash);

  return password;
}

/**
 * Deterministic shuffle using hash as seed
 */
function shuffleString(str: string, seed: string): string {
  const chars = str.split('');
  
  for (let i = chars.length - 1; i > 0; i--) {
    const seedIndex = (i * 2) % seed.length;
    const hexPair = seed.substring(seedIndex, seedIndex + 2);
    const j = parseInt(hexPair, 16) % (i + 1);
    [chars[i], chars[j]] = [chars[j]!, chars[i]!];
  }
  
  return chars.join('');
}