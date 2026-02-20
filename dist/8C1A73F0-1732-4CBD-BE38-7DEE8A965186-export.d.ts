import { KyberKeyPair, KyberCiphertext } from './kyber';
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
export declare class KyberStorage {
    private readonly KEYS_STORAGE_KEY;
    private readonly CIPHERTEXTS_STORAGE_KEY;
    /**
     * Store a key pair in localStorage
     */
    storeKeyPair(keyPair: KyberKeyPair, securityLevel?: string): string;
    /**
     * Retrieve a key pair by ID
     */
    getKeyPair(id: string): KyberKeyPair | null;
    /**
     * Get all stored key pairs
     */
    getAllStoredKeyPairs(): StoredKeyPair[];
    /**
     * Delete a key pair by ID
     */
    deleteKeyPair(id: string): boolean;
    /**
     * Store a ciphertext in localStorage
     */
    storeCiphertext(ciphertext: KyberCiphertext, recipientKeyId?: string): string;
    /**
     * Retrieve a ciphertext by ID
     */
    getCiphertext(id: string): KyberCiphertext | null;
    /**
     * Get all stored ciphertexts
     */
    getAllStoredCiphertexts(): StoredCiphertext[];
    /**
     * Delete a ciphertext by ID
     */
    deleteCiphertext(id: string): boolean;
    /**
     * Clear all stored data
     */
    clearAll(): void;
    /**
     * Export key pair for backup/transmission
     */
    exportKeyPair(id: string): StoredKeyPair | null;
    /**
     * Import key pair from backup/transmission
     */
    importKeyPair(storedKeyPair: StoredKeyPair): string;
    /**
     * Generate a unique ID
     */
    private generateId;
    /**
     * Get storage statistics
     */
    getStorageStats(): {
        keyPairs: number;
        ciphertexts: number;
    };
}
export declare const kyberStorage: KyberStorage;
