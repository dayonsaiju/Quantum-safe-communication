export type KyberSecurityLevel = 'MlKem512' | 'MlKem768' | 'MlKem1024';
export interface KyberKeyPair {
    publicKey: Uint8Array;
    privateKey: Uint8Array;
}
export interface KyberCiphertext {
    ciphertext: Uint8Array;
    sharedSecret: Uint8Array;
}
export declare class KyberCrypto {
    private securityLevel;
    constructor(securityLevel?: KyberSecurityLevel);
    private getKyberInstance;
    /**
     * Generate a new Kyber key pair
     */
    generateKeyPair(): Promise<KyberKeyPair>;
    /**
     * Encapsulate a shared secret using the recipient's public key
     */
    encapsulate(publicKey: Uint8Array): Promise<KyberCiphertext>;
    /**
     * Decapsulate the shared secret using the private key
     */
    decapsulate(ciphertext: Uint8Array, privateKey: Uint8Array): Promise<Uint8Array>;
    /**
     * Convert Uint8Array to base64 string for storage/transmission
     */
    uint8ArrayToBase64(data: Uint8Array): string;
    /**
     * Convert base64 string back to Uint8Array
     */
    base64ToUint8Array(base64: string): Uint8Array;
    /**
     * Serialize key pair for storage
     */
    serializeKeyPair(keyPair: KyberKeyPair): {
        publicKey: string;
        privateKey: string;
    };
    /**
     * Deserialize key pair from storage
     */
    deserializeKeyPair(serialized: {
        publicKey: string;
        privateKey: string;
    }): KyberKeyPair;
    /**
     * Serialize ciphertext for transmission
     */
    serializeCiphertext(ciphertext: KyberCiphertext): {
        ciphertext: string;
        sharedSecret: string;
    };
    /**
     * Deserialize ciphertext from transmission
     */
    deserializeCiphertext(serialized: {
        ciphertext: string;
        sharedSecret: string;
    }): KyberCiphertext;
}
/**
 * Default Kyber instance with Kyber768 security level
 */
export declare const kyberCrypto: KyberCrypto;
/**
 * Convenience functions for quick operations
 */
export declare const generateKyberKeys: () => Promise<KyberKeyPair>;
export declare const encapsulateSecret: (publicKey: Uint8Array) => Promise<KyberCiphertext>;
export declare const decapsulateSecret: (ciphertext: Uint8Array, privateKey: Uint8Array) => Promise<Uint8Array<ArrayBufferLike>>;
