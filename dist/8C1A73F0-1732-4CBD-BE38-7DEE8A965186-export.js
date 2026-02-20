import { kyberCrypto } from './kyber';
export class KyberStorage {
    constructor() {
        this.KEYS_STORAGE_KEY = 'kyber_keypairs';
        this.CIPHERTEXTS_STORAGE_KEY = 'kyber_ciphertexts';
    }
    /**
     * Store a key pair in localStorage
     */
    storeKeyPair(keyPair, securityLevel = 'MlKem768') {
        const id = this.generateId();
        const storedKeyPair = {
            id,
            publicKey: kyberCrypto.uint8ArrayToBase64(keyPair.publicKey),
            privateKey: kyberCrypto.uint8ArrayToBase64(keyPair.privateKey),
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
    getKeyPair(id) {
        const keyPairs = this.getAllStoredKeyPairs();
        const found = keyPairs.find(kp => kp.id === id);
        if (!found)
            return null;
        return {
            publicKey: kyberCrypto.base64ToUint8Array(found.publicKey),
            privateKey: kyberCrypto.base64ToUint8Array(found.privateKey)
        };
    }
    /**
     * Get all stored key pairs
     */
    getAllStoredKeyPairs() {
        try {
            const stored = localStorage.getItem(this.KEYS_STORAGE_KEY);
            return stored ? JSON.parse(stored) : [];
        }
        catch {
            return [];
        }
    }
    /**
     * Delete a key pair by ID
     */
    deleteKeyPair(id) {
        const keyPairs = this.getAllStoredKeyPairs();
        const filtered = keyPairs.filter(kp => kp.id !== id);
        if (filtered.length === keyPairs.length)
            return false;
        localStorage.setItem(this.KEYS_STORAGE_KEY, JSON.stringify(filtered));
        return true;
    }
    /**
     * Store a ciphertext in localStorage
     */
    storeCiphertext(ciphertext, recipientKeyId) {
        const id = this.generateId();
        const storedCiphertext = {
            id,
            ciphertext: kyberCrypto.uint8ArrayToBase64(ciphertext.ciphertext),
            sharedSecret: kyberCrypto.uint8ArrayToBase64(ciphertext.sharedSecret),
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
    getCiphertext(id) {
        const ciphertexts = this.getAllStoredCiphertexts();
        const found = ciphertexts.find(ct => ct.id === id);
        if (!found)
            return null;
        return {
            ciphertext: kyberCrypto.base64ToUint8Array(found.ciphertext),
            sharedSecret: kyberCrypto.base64ToUint8Array(found.sharedSecret)
        };
    }
    /**
     * Get all stored ciphertexts
     */
    getAllStoredCiphertexts() {
        try {
            const stored = localStorage.getItem(this.CIPHERTEXTS_STORAGE_KEY);
            return stored ? JSON.parse(stored) : [];
        }
        catch {
            return [];
        }
    }
    /**
     * Delete a ciphertext by ID
     */
    deleteCiphertext(id) {
        const ciphertexts = this.getAllStoredCiphertexts();
        const filtered = ciphertexts.filter(ct => ct.id !== id);
        if (filtered.length === ciphertexts.length)
            return false;
        localStorage.setItem(this.CIPHERTEXTS_STORAGE_KEY, JSON.stringify(filtered));
        return true;
    }
    /**
     * Clear all stored data
     */
    clearAll() {
        localStorage.removeItem(this.KEYS_STORAGE_KEY);
        localStorage.removeItem(this.CIPHERTEXTS_STORAGE_KEY);
    }
    /**
     * Export key pair for backup/transmission
     */
    exportKeyPair(id) {
        const keyPairs = this.getAllStoredKeyPairs();
        return keyPairs.find(kp => kp.id === id) || null;
    }
    /**
     * Import key pair from backup/transmission
     */
    importKeyPair(storedKeyPair) {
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
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    /**
     * Get storage statistics
     */
    getStorageStats() {
        return {
            keyPairs: this.getAllStoredKeyPairs().length,
            ciphertexts: this.getAllStoredCiphertexts().length
        };
    }
}
export const kyberStorage = new KyberStorage();
