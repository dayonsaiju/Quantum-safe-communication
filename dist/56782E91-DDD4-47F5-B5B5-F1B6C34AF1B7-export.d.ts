/**
 * Kyber Server API Interface
 * Handles the server-side relay functionality for the complete Kyber system
 *
 * Server only relays data — it never learns the secret key.
 */
export interface KyberServerAPI {
    uploadPublicKey(userId: string, publicKey: string): Promise<{
        success: boolean;
        keyId: string;
    }>;
    getPublicKey(userId: string): Promise<{
        publicKey: string | null;
        error?: string;
    }>;
    sendCiphertext(fromUserId: string, toUserId: string, ciphertext: string): Promise<{
        success: boolean;
        messageId: string;
    }>;
    getCiphertext(userId: string): Promise<{
        ciphertext: string | null;
        fromUserId?: string;
        messageId?: string;
    }>;
    deletePublicKey(userId: string): Promise<{
        success: boolean;
    }>;
    deleteCiphertext(messageId: string): Promise<{
        success: boolean;
    }>;
}
/**
 * Mock Server Implementation for Development
 * In production, replace with actual server API calls
 */
export declare class MockKyberServer implements KyberServerAPI {
    private publicKeyStore;
    private ciphertextStore;
    uploadPublicKey(userId: string, publicKey: string): Promise<{
        success: boolean;
        keyId: string;
    }>;
    getPublicKey(userId: string): Promise<{
        publicKey: string | null;
        error?: string;
    }>;
    sendCiphertext(fromUserId: string, toUserId: string, ciphertext: string): Promise<{
        success: boolean;
        messageId: string;
    }>;
    getCiphertext(userId: string): Promise<{
        ciphertext: string | null;
        fromUserId?: string;
        messageId?: string;
    }>;
    deletePublicKey(userId: string): Promise<{
        success: boolean;
    }>;
    deleteCiphertext(messageId: string): Promise<{
        success: boolean;
    }>;
    getStoredKeysCount(): number;
    getStoredCiphertextsCount(): number;
    clearAll(): void;
}
/**
 * Production Server API Client
 * Replace with your actual API endpoints
 */
export declare class ProductionKyberServer implements KyberServerAPI {
    private baseUrl;
    constructor(baseUrl?: string);
    uploadPublicKey(userId: string, publicKey: string): Promise<{
        success: boolean;
        keyId: string;
    }>;
    getPublicKey(userId: string): Promise<{
        publicKey: string | null;
        error?: string;
    }>;
    sendCiphertext(fromUserId: string, toUserId: string, ciphertext: string): Promise<{
        success: boolean;
        messageId: string;
    }>;
    getCiphertext(userId: string): Promise<{
        ciphertext: string | null;
        fromUserId?: string;
        messageId?: string;
    }>;
    deletePublicKey(userId: string): Promise<{
        success: boolean;
    }>;
    deleteCiphertext(messageId: string): Promise<{
        success: boolean;
    }>;
}
/**
 * Server instance for use in the application
 */
export declare const kyberServer: MockKyberServer;
