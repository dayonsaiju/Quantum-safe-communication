/**
 * Complete Crystalis Kyber Implementation
 * Following the exact mathematical process outlined in the specification
 * Using lattice-based WASM implementation
 */
export type KyberSecurityLevel = 'MlKem512' | 'MlKem768' | 'MlKem1024';
export interface KyberKeyPair {
    publicKey: Uint8Array;
    privateKey: Uint8Array;
    userId?: string;
    signature?: Uint8Array;
    createdAt?: number;
}
export interface AuthenticatedUser {
    userId: string;
    publicKey: Uint8Array;
    signature: Uint8Array;
    certificate?: string;
    verified: boolean;
}
export interface KyberCiphertext {
    ciphertext: Uint8Array;
    sharedSecret: Uint8Array;
    iv?: Uint8Array;
    authTag?: Uint8Array;
}
export interface KyberSystemState {
    phase: 'keygen' | 'encapsulation' | 'decapsulation' | 'communication';
    userRole: 'sender' | 'receiver' | null;
    keyPair?: KyberKeyPair;
    ciphertext?: KyberCiphertext;
    sharedSecret?: Uint8Array;
    sessionKeyExpiration?: number;
    createdAt?: number;
}
/**
 * Complete Kyber System Implementation
 * Follows the exact mathematical process:
 * 1. KeyGen: Generate random s, compute t = A*s + e
 * 2. Encapsulate: Generate random m, compute u = A^T*r + e1, v = t^T*r + e2 + m
 * 3. Decapsulate: Recover m' = v - s^T*u, derive K = Hash(m' || ciphertext)
 */
export declare class KyberCompleteSystem {
    private securityLevel;
    private systemState;
    private sessionDuration;
    constructor(securityLevel?: KyberSecurityLevel, sessionDuration?: number);
    /**
     * Phase 1: Key Generation (User A - Receiver)
     *
     * Mathematical Process:
     * 1. Generate random secret vector s
     * 2. Generate noise values e
     * 3. Compute t = A*s + e
     * 4. Produce Public Key (pk) and Private Key (sk)
     *
     * Storage:
     * - pk → uploaded to server
     * - sk → stored locally (never shared)
     */
    phase1_KeyGeneration(userId?: string): Promise<{
        keyPair: KyberKeyPair;
        publicKeyForServer: string;
    }>;
    /**
     * Generate digital signature for identity verification
     * Uses Ed25519 for signing the public key with user identity
     */
    generateIdentitySignature(userId: string, privateKey: Uint8Array, publicKey: Uint8Array): Promise<Uint8Array>;
    /**
     * Verify user identity and signature
     */
    verifyUserIdentity(userId: string, publicKey: Uint8Array, signature: Uint8Array): Promise<{
        isValid: boolean;
        errors: string[];
    }>;
    /**
     * Authenticate user and create authenticated user object
     */
    authenticateUser(userId: string, publicKey: Uint8Array, signature: Uint8Array, certificate?: string): Promise<AuthenticatedUser>;
    /**
     * Create authenticated key pair with identity binding
     */
    createAuthenticatedKeyPair(userId: string): Promise<{
        keyPair: KyberKeyPair;
        authenticatedUser: AuthenticatedUser;
    }>;
    /**
     * Validate public key before encapsulation
     * Prevents malicious key injection attacks
     */
    validatePublicKey(publicKey: Uint8Array): Promise<{
        isValid: boolean;
        errors: string[];
    }>;
    /**
     * Phase 2: Encapsulation (User B - Sender)
     *
     * Mathematical Process:
     * 1. Download A's public key
     * 2. Validate public key to prevent malicious injection
     * 3. Generate random message m
     * 4. Compute ciphertext:
     *    - u = A^T*r + e1
     *    - v = t^T*r + e2 + m
     * 5. Derive shared secret: K = Hash(m || ciphertext)
     * 6. Send ciphertext to A
     */
    phase2_Encapsulation(recipientPublicKeyBase64: string): Promise<{
        ciphertext: KyberCiphertext;
        ciphertextForServer: string;
        sharedSecret: Uint8Array;
        validationPassed: boolean;
    }>;
    /**
     * Phase 3: Decapsulation (User A - Receiver)
     *
     * Mathematical Process:
     * 1. Use private key sk (secret vector s)
     * 2. Recover message: m' = v - s^T*u
     * 3. Generate shared key: K = Hash(m' || ciphertext)
     *
     * Result: User A key = User B key (No key was transmitted)
     */
    phase3_Decapsulation(ciphertextBase64: string, privateKey: Uint8Array): Promise<{
        sharedSecret: Uint8Array;
        verificationSuccess: boolean;
    }>;
    /**
     * Phase 4: Secure Communication
     *
     * After K is generated, use AES-256-GCM for production-grade encryption
     */
    phase4_SecureCommunication(message: string, sharedSecret: Uint8Array, encrypt?: boolean): Promise<{
        data: string;
        method: string;
        iv?: string;
        authTag?: string;
    }>;
    /**
     * Check if session has expired and needs rekeying
     */
    isSessionExpired(): boolean;
    /**
     * Get remaining time until session expires (in milliseconds)
     */
    getSessionTimeRemaining(): number;
    /**
     * Auto-rekey functionality - generates new keys when session expires
     */
    autoRekey(userId?: string): Promise<{
        keyPair: KyberKeyPair;
        publicKeyForServer: string;
        rekeyed: boolean;
    }>;
    /**
     * Set custom session duration
     */
    setSessionDuration(durationMs: number): void;
    /**
     * Get current system state
     */
    getSystemState(): KyberSystemState;
    /**
     * Get the appropriate KEM class based on security level
     */
    private getKemClass;
    /**
     * Utility: Convert Uint8Array to base64 string
     */
    uint8ArrayToBase64(data: Uint8Array): string;
    /**
     * Utility: Convert base64 string to Uint8Array
     */
    base64ToUint8Array(base64: string): Uint8Array;
    /**
     * Get system statistics
     */
    getSystemStats(): {
        securityLevel: KyberSecurityLevel;
        currentPhase: string;
        userRole: string | null;
        hasKeyPair: boolean;
        hasCiphertext: boolean;
        hasSharedSecret: boolean;
    };
}
/**
 * Factory function for creating complete Kyber systems
 */
export declare function createKyberSystem(securityLevel?: KyberSecurityLevel, sessionDuration?: number): KyberCompleteSystem;
/**
 * Factory function for creating authenticated Kyber systems
 */
export declare function createAuthenticatedKyberSystem(userId: string, securityLevel?: KyberSecurityLevel, sessionDuration?: number): Promise<{
    system: KyberCompleteSystem;
    keyPair: KyberKeyPair;
    authenticatedUser: AuthenticatedUser;
}>;
/**
 * Default system instance
 */
export declare const kyberSystem: KyberCompleteSystem;
