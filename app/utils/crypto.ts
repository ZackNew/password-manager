import CryptoJS from 'crypto-js';

/**
 * Hash the master password to create a user identifier
 * Used for: finding user in DB without storing actual password
 */
export function hashMasterPassword(masterPassword: string): string {
  return CryptoJS.SHA256(masterPassword).toString();
}

/**
 * Encrypt data with master password
 * Used for: encrypting platform list before sending to server
 */
export function encrypt(data: any, masterPassword: string): string {
  const jsonString = JSON.stringify(data);
  return CryptoJS.AES.encrypt(jsonString, masterPassword).toString();
}

/**
 * Decrypt data with master password
 * Used for: decrypting platform list after fetching from server
 */
export function decrypt(encryptedData: string, masterPassword: string): any {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, masterPassword);
    const decryptedString = bytes.toString(CryptoJS.enc.Utf8);
    return JSON.parse(decryptedString);
  } catch (error) {
    throw new Error('Decryption failed - wrong password or corrupted data');
  }
}