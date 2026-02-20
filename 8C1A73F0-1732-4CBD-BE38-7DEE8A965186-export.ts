import { KyberKeyPair, KyberCiphertext, KyberCompleteSystem } from './0494702D-2324-4FA6-9867-C6303D8480F5-export';

// Create a helper instance for utility methods
const kyberHelper = new KyberCompleteSystem();

export interface StoredKeyPair {
  id: string;
  publicKey: string;
  privateKey: string;
  createdAt: string;
  securityLevel: string;
}

export interface StoredCiphertext {
  id: string;
  ciphertext: string;
  sharedSecret: string;
  createdAt: string;
  recipientKeyId?: string;
}

export class KyberStorage {
  private readonly KEYS_STORAGE_KEY = 'kyber_keypairs';
  private readonly CIPHERTEXTS_STORAGE_KEY = 'kyber_ciphertexts';

  /**
   * Store a key pair in localStorage
   */
  storeKeyPair(keyPair: KyberKeyPair, securityLevel: string = 'MlKem768'): string {
    const id = this.generateId();
    const storedKeyPair: StoredKeyPair = {
      id,
      publicKey: kyberHelper.uint8ArrayToBase64(keyPair.publicKey),
      privateKey: kyberHelper.uint8ArrayToBase64(keyPair.privateKey),
      createdAt: new Date().toISOString(),
      securityLevel
    };

    const existingKeys = this.getAllStoredKeyPairs();
    existingKeys.push(storedKeyPair);
    localStorage.setItem(this.KEYS_STORAGE_KEY, JSON.stringify(existingKeys));

    return id;
  }

  /**
   * Retrieve a key pair by ID
   */
  getKeyPair(id: string): KyberKeyPair | null {
    const keyPairs = this.getAllStoredKeyPairs();
    const found = keyPairs.find(kp => kp.id === id);
    
    if (!found) return null;

    return {
      publicKey: kyberHelper.base64ToUint8Array(found.publicKey),
      privateKey: kyberHelper.base64ToUint8Array(found.privateKey)
    };
  }

  /**
   * Get all stored key pairs
   */
  getAllStoredKeyPairs(): StoredKeyPair[] {
    try {
      const stored = localStorage.getItem(this.KEYS_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  /**
   * Delete a key pair by ID
   */
  deleteKeyPair(id: string): boolean {
    const keyPairs = this.getAllStoredKeyPairs();
    const filtered = keyPairs.filter(kp => kp.id !== id);
    
    if (filtered.length === keyPairs.length) return false;
    
    localStorage.setItem(this.KEYS_STORAGE_KEY, JSON.stringify(filtered));
    return true;
  }

  /**
   * Store a ciphertext in localStorage
   */
  storeCiphertext(ciphertext: KyberCiphertext, recipientKeyId?: string): string {
    const id = this.generateId();
    const storedCiphertext: StoredCiphertext = {
      id,
      ciphertext: kyberHelper.uint8ArrayToBase64(ciphertext.ciphertext),
      sharedSecret: kyberHelper.uint8ArrayToBase64(ciphertext.sharedSecret),
      createdAt: new Date().toISOString(),
      recipientKeyId
    };

    const existingCiphertexts = this.getAllStoredCiphertexts();
    existingCiphertexts.push(storedCiphertext);
    localStorage.setItem(this.CIPHERTEXTS_STORAGE_KEY, JSON.stringify(existingCiphertexts));

    return id;
  }

  /**
   * Retrieve a ciphertext by ID
   */
  getCiphertext(id: string): KyberCiphertext | null {
    const ciphertexts = this.getAllStoredCiphertexts();
    const found = ciphertexts.find(ct => ct.id === id);
    
    if (!found) return null;

    return {
      ciphertext: kyberHelper.base64ToUint8Array(found.ciphertext),
      sharedSecret: kyberHelper.base64ToUint8Array(found.sharedSecret)
    };
  }

  /**
   * Get all stored ciphertexts
   */
  getAllStoredCiphertexts(): StoredCiphertext[] {
    try {
      const stored = localStorage.getItem(this.CIPHERTEXTS_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  /**
   * Delete a ciphertext by ID
   */
  deleteCiphertext(id: string): boolean {
    const ciphertexts = this.getAllStoredCiphertexts();
    const filtered = ciphertexts.filter(ct => ct.id !== id);
    
    if (filtered.length === ciphertexts.length) return false;
    
    localStorage.setItem(this.CIPHERTEXTS_STORAGE_KEY, JSON.stringify(filtered));
    return true;
  }

  /**
   * Clear all stored data
   */
  clearAll(): void {
    localStorage.removeItem(this.KEYS_STORAGE_KEY);
    localStorage.removeItem(this.CIPHERTEXTS_STORAGE_KEY);
  }

  /**
   * Export key pair for backup/transmission
   */
  exportKeyPair(id: string): StoredKeyPair | null {
    const keyPairs = this.getAllStoredKeyPairs();
    return keyPairs.find(kp => kp.id === id) || null;
  }

  /**
   * Import key pair from backup/transmission
   */
  importKeyPair(storedKeyPair: StoredKeyPair): string {
    const existingKeys = this.getAllStoredKeyPairs();
    
    // Check if key pair already exists
    if (existingKeys.some(kp => kp.id === storedKeyPair.id)) {
      throw new Error('Key pair with this ID already exists');
    }

    existingKeys.push(storedKeyPair);
    localStorage.setItem(this.KEYS_STORAGE_KEY, JSON.stringify(existingKeys));
    
    return storedKeyPair.id;
  }

  /**
   * Generate a unique ID
   */
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  /**
   * Get storage statistics
   */
  getStorageStats(): { keyPairs: number; ciphertexts: number } {
    return {
      keyPairs: this.getAllStoredKeyPairs().length,
      ciphertexts: this.getAllStoredCiphertexts().length
    };
  }
}

export const kyberStorage = new KyberStorage();
