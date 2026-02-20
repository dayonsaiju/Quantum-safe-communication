/**
 * Example usage of Crystalis Kyber implementation
 *
 * This file demonstrates how to use the Kyber crypto functions
 * in various scenarios within your application.
 */
export declare function basicKeyExchange(): Promise<{
    aliceKeyPair: any;
    bobKeyPair: any;
    ciphertext: any;
    sharedSecret: any;
}>;
export declare function persistentKeyManagement(): Promise<{
    keyId: any;
    keyPair: any;
}>;
export declare class SecureMessenger {
    private keyPair;
    private keyId;
    initialize(): Promise<void>;
    getPublicKey(): Uint8Array | null;
    encryptMessage(recipientPublicKey: Uint8Array, message: string): Promise<{
        ciphertext: Uint8Array;
        encryptedMessage: string;
    }>;
    decryptMessage(ciphertext: Uint8Array, encryptedMessage: string): Promise<string>;
}
export declare const useSecureMessaging: () => {
    messenger: any;
    isInitialized: any;
};
export declare class KyberAPI {
    static sharePublicKey(userId: string, publicKey: Uint8Array): Promise<any>;
    static getPublicKey(userId: string): Promise<Uint8Array | null>;
    static sendEncryptedMessage(recipientId: string, message: string): Promise<{
        ciphertext: string;
        encryptedMessage: string;
    }>;
}
export declare class KeyRotationManager {
    static rotateKeys(): Promise<string>;
}
export declare const exampleUsage: () => Promise<void>;
