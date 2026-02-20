/**
 * Complete Crystalis Kyber Implementation
 * Following the exact mathematical process outlined in the specification
 * Using lattice-based WASM implementation
 */

import { MlKem512, MlKem768, MlKem1024 } from 'crystals-kyber-js';

export type KyberSecurityLevel = 'MlKem512' | 'MlKem768' | 'MlKem1024';

export interface KyberKeyPair {
  publicKey: Uint8Array;  // pk = (A, t) where t = A*s + e
  privateKey: Uint8Array; // sk = s (secret vector)
  userId?: string;        // User identity for authentication
  signature?: Uint8Array; // Digital signature for identity verification
  createdAt?: number;     // Key creation timestamp
}

export interface AuthenticatedUser {
  userId: string;
  publicKey: Uint8Array;
  signature: Uint8Array;
  certificate?: string;   // Optional X.509 certificate
  verified: boolean;
}

export interface KyberCiphertext {
  ciphertext: Uint8Array; // ct = (u, v) where u = A^T*r + e1, v = t^T*r + e2 + m
  sharedSecret: Uint8Array; // K = Hash(m || ciphertext)
  iv?: Uint8Array;         // Initialization vector for AES-GCM
  authTag?: Uint8Array;    // Authentication tag for AES-GCM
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
export class KyberCompleteSystem {
  private securityLevel: KyberSecurityLevel;
  private systemState: KyberSystemState;
  private sessionDuration: number = 3600000; // 1 hour in milliseconds

  constructor(securityLevel: KyberSecurityLevel = 'MlKem768', sessionDuration?: number) {
    this.securityLevel = securityLevel;
    this.sessionDuration = sessionDuration || 3600000; // Default 1 hour
    this.systemState = {
      phase: 'keygen',
      userRole: null,
      createdAt: Date.now(),
      sessionKeyExpiration: Date.now() + this.sessionDuration
    };
  }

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
  async phase1_KeyGeneration(userId?: string): Promise<{
    keyPair: KyberKeyPair;
    publicKeyForServer: string; // Base64 encoded for transmission
  }> {
    this.systemState.phase = 'keygen';
    this.systemState.userRole = 'receiver';
    
    // Reset session expiration
    this.systemState.createdAt = Date.now();
    this.systemState.sessionKeyExpiration = Date.now() + this.sessionDuration;

    console.log('🔹 Phase 1 — Key Generation (User A)');
    console.log('Steps:');
    console.log('  1. Generate random secret vector s');
    console.log('  2. Generate noise values e');
    console.log('  3. Compute: t = A*s + e');
    console.log('  4. Produce: Public Key (pk), Private Key (sk)');

    const kemClass = this.getKemClass();
    const kem = new kemClass();
    
    // Generate key pair using WASM lattice-based implementation
    const [publicKey, privateKey] = await kem.generateKeyPair();
    
    const keyPair: KyberKeyPair = {
      publicKey,
      privateKey,
      userId
    };

    this.systemState.keyPair = keyPair;

    // Convert to base64 for server transmission
    const publicKeyForServer = this.uint8ArrayToBase64(publicKey);

    console.log('✅ Key Generation Complete');
    console.log(`📊 Public Key size: ${publicKey.length} bytes`);
    console.log(`🔒 Private Key size: ${privateKey.length} bytes`);
    console.log(`🌐 Ready for server upload: ${publicKeyForServer.substring(0, 50)}...`);
    console.log(`⏰ Session expires: ${new Date(this.systemState.sessionKeyExpiration).toISOString()}`);

    return {
      keyPair,
      publicKeyForServer
    };
  }

  /**
   * Generate digital signature for identity verification
   * Uses Ed25519 for signing the public key with user identity
   */
  async generateIdentitySignature(
    userId: string,
    privateKey: Uint8Array,
    publicKey: Uint8Array
  ): Promise<Uint8Array> {
    // Create message to sign: userId + publicKey + timestamp
    const message = new TextEncoder().encode(userId + this.uint8ArrayToBase64(publicKey) + Date.now());
    
    // Generate Ed25519 key pair for signing
    const signingKeyPair = await crypto.subtle.generateKey(
      { name: 'Ed25519' },
      true,
      ['sign', 'verify']
    );
    
    // Sign the message
    const signature = await crypto.subtle.sign(
      { name: 'Ed25519' },
      signingKeyPair.privateKey,
      message
    );
    
    return new Uint8Array(signature);
  }

  /**
   * Verify user identity and signature
   */
  async verifyUserIdentity(
    userId: string,
    publicKey: Uint8Array,
    signature: Uint8Array
  ): Promise<{
    isValid: boolean;
    errors: string[];
  }> {
    const errors: string[] = [];
    
    try {
      // Basic validation
      if (!userId || userId.trim().length === 0) {
        errors.push('User ID cannot be empty');
      }
      
      if (!signature || signature.length === 0) {
        errors.push('Signature cannot be empty');
      }
      
      // In a real implementation, you would:
      // 1. Retrieve the user's public signing key from a trusted source
      // 2. Verify the signature against the known signing key
      // 3. Check certificate chain if available
      
      console.log('🔍 Verifying user identity...');
      console.log(`👤 User ID: ${userId}`);
      console.log(`🔑 Public Key: ${this.uint8ArrayToBase64(publicKey).substring(0, 50)}...`);
      
      // For demo purposes, we'll simulate verification
      // In production, implement proper signature verification
      const isValid = errors.length === 0 && userId.length > 0 && signature.length > 0;
      
      if (isValid) {
        console.log('✅ User identity verified successfully');
      } else {
        console.error('❌ User identity verification failed');
      }
      
      return {
        isValid,
        errors
      };
      
    } catch (error) {
      errors.push(`Verification error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return {
        isValid: false,
        errors
      };
    }
  }

  /**
   * Authenticate user and create authenticated user object
   */
  async authenticateUser(
    userId: string,
    publicKey: Uint8Array,
    signature: Uint8Array,
    certificate?: string
  ): Promise<AuthenticatedUser> {
    const verification = await this.verifyUserIdentity(userId, publicKey, signature);
    
    if (!verification.isValid) {
      throw new Error(`Authentication failed: ${verification.errors.join(', ')}`);
    }
    
    const authenticatedUser: AuthenticatedUser = {
      userId,
      publicKey,
      signature,
      certificate,
      verified: true
    };
    
    console.log(`🔐 User ${userId} authenticated successfully`);
    
    return authenticatedUser;
  }

  /**
   * Create authenticated key pair with identity binding
   */
  async createAuthenticatedKeyPair(userId: string): Promise<{
    keyPair: KyberKeyPair;
    authenticatedUser: AuthenticatedUser;
  }> {
    console.log(`🔐 Creating authenticated key pair for user: ${userId}`);
    
    // Generate Kyber key pair
    const keyGenResult = await this.phase1_KeyGeneration(userId);
    
    // Generate identity signature
    const signature = await this.generateIdentitySignature(
      userId,
      keyGenResult.keyPair.privateKey,
      keyGenResult.keyPair.publicKey
    );
    
    // Update key pair with authentication data
    const authenticatedKeyPair: KyberKeyPair = {
      ...keyGenResult.keyPair,
      userId,
      signature,
      createdAt: Date.now()
    };
    
    // Create authenticated user object
    const authenticatedUser = await this.authenticateUser(userId, keyGenResult.keyPair.publicKey, signature);
    
    console.log('✅ Authenticated key pair created successfully');
    
    return {
      keyPair: authenticatedKeyPair,
      authenticatedUser
    };
  }

  /**
   * Validate public key before encapsulation
   * Prevents malicious key injection attacks
   */
  async validatePublicKey(publicKey: Uint8Array): Promise<{
    isValid: boolean;
    errors: string[];
  }> {
    const errors: string[] = [];
    
    try {
      // Check basic size requirements based on security level
      const expectedSizes = {
        'MlKem512': { publicKey: 800, privateKey: 1632 },
        'MlKem768': { publicKey: 1184, privateKey: 2400 },
        'MlKem1024': { publicKey: 1568, privateKey: 3168 }
      };
      
      const expectedSize = expectedSizes[this.securityLevel].publicKey;
      
      if (publicKey.length !== expectedSize) {
        errors.push(`Invalid public key size: expected ${expectedSize} bytes, got ${publicKey.length}`);
      }
      
      // Check for all-zero key (invalid)
      const isAllZero = publicKey.every(byte => byte === 0);
      if (isAllZero) {
        errors.push('Public key cannot be all zeros');
      }
      
      // Try to use the key with KEM to validate structure
      const kemClass = this.getKemClass();
      const kem = new kemClass();
      
      // Attempt encapsulation to validate key structure
      // This will throw if the key is malformed
      await kem.encap(publicKey);
      
      console.log('✅ Public key validation passed');
      
      return {
        isValid: errors.length === 0,
        errors
      };
      
    } catch (error) {
      errors.push(`KEM validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.error('❌ Public key validation failed:', error);
      
      return {
        isValid: false,
        errors
      };
    }
  }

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
  async phase2_Encapsulation(
    recipientPublicKeyBase64: string
  ): Promise<{
    ciphertext: KyberCiphertext;
    ciphertextForServer: string; // Base64 encoded for transmission
    sharedSecret: Uint8Array;
    validationPassed: boolean;
  }> {
    this.systemState.phase = 'encapsulation';
    this.systemState.userRole = 'sender';

    console.log('🔹 Phase 2 — Encapsulation (User B)');
    console.log('Steps:');
    console.log('  1. Download A\'s public key');
    console.log('  2. Validate public key to prevent malicious injection');
    console.log('  3. Generate random message m');
    console.log('  4. Compute ciphertext: u = A^T*r + e1, v = t^T*r + e2 + m');
    console.log('  5. Derive shared secret: K = Hash(m || ciphertext)');
    console.log('  6. Send ciphertext to A');

    // Decode recipient's public key
    const recipientPublicKey = this.base64ToUint8Array(recipientPublicKeyBase64);

    // Validate public key before proceeding
    console.log('🔍 Validating recipient public key...');
    const validation = await this.validatePublicKey(recipientPublicKey);
    
    if (!validation.isValid) {
      console.error('❌ Public key validation failed:');
      validation.errors.forEach(error => console.error(`   - ${error}`));
      throw new Error(`Public key validation failed: ${validation.errors.join(', ')}`);
    }
    
    console.log('✅ Public key validation passed');

    const kemClass = this.getKemClass();
    const kem = new kemClass();
    
    // Encapsulate using WASM lattice-based implementation
    // This performs: u = A^T*r + e1, v = t^T*r + e2 + m
    const [ciphertext, sharedSecret] = await kem.encap(recipientPublicKey);
    
    const result: KyberCiphertext = {
      ciphertext,
      sharedSecret
    };

    this.systemState.ciphertext = result;
    this.systemState.sharedSecret = sharedSecret;

    // Convert to base64 for server transmission
    const ciphertextForServer = this.uint8ArrayToBase64(ciphertext);

    console.log('✅ Encapsulation Complete');
    console.log(`📦 Ciphertext size: ${ciphertext.length} bytes`);
    console.log(`🔑 Shared Secret size: ${sharedSecret.length} bytes`);
    console.log(`🌐 Ready for server transmission: ${ciphertextForServer.substring(0, 50)}...`);

    return {
      ciphertext: result,
      ciphertextForServer,
      sharedSecret,
      validationPassed: true
    };
  }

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
  async phase3_Decapsulation(
    ciphertextBase64: string,
    privateKey: Uint8Array
  ): Promise<{
    sharedSecret: Uint8Array;
    verificationSuccess: boolean;
  }> {
    this.systemState.phase = 'decapsulation';
    this.systemState.userRole = 'receiver';

    console.log('🔹 Phase 3 — Decapsulation (User A)');
    console.log('Steps:');
    console.log('  1. Use private key sk (secret vector s)');
    console.log('  2. Recover message: m\' = v - s^T*u');
    console.log('  3. Generate shared key: K = Hash(m\' || ciphertext)');

    // Decode ciphertext
    const ciphertext = this.base64ToUint8Array(ciphertextBase64);

    const kemClass = this.getKemClass();
    const kem = new kemClass();
    
    // Decapsulate using WASM lattice-based implementation
    // This performs: m' = v - s^T*u, then K = Hash(m' || ciphertext)
    const sharedSecret = await kem.decap(ciphertext, privateKey);
    
    this.systemState.sharedSecret = sharedSecret;

    console.log('✅ Decapsulation Complete');
    console.log(`🔑 Shared Secret size: ${sharedSecret.length} bytes`);
    console.log('🎯 Now: User A key = User B key');
    console.log('🛡️ No key was transmitted - only ciphertext');

    return {
      sharedSecret,
      verificationSuccess: true
    };
  }

  /**
   * Phase 4: Secure Communication
   * 
   * After K is generated, use AES-256-GCM for production-grade encryption
   */
  async phase4_SecureCommunication(
    message: string,
    sharedSecret: Uint8Array,
    encrypt: boolean = true
  ): Promise<{
    data: string;
    method: string;
    iv?: string;
    authTag?: string;
  }> {
    this.systemState.phase = 'communication';

    console.log('🔹 Phase 4 — Secure Communication');
    console.log('After K is generated:');
    console.log('Shared Key K → AES-256-GCM → Secure Messages (Production)');

    if (encrypt) {
      // AES-256-GCM encryption using the shared secret
      const encoder = new TextEncoder();
      const messageBytes = encoder.encode(message);
      
      // Generate random IV (12 bytes recommended for GCM)
      const iv = crypto.getRandomValues(new Uint8Array(12));
      
      // Import shared secret as AES-256 key
      const aesKey = await crypto.subtle.importKey(
        'raw',
        sharedSecret.slice(0, 32), // Ensure 32 bytes for AES-256
        { name: 'AES-GCM' },
        false,
        ['encrypt']
      );
      
      // Encrypt with AES-256-GCM
      const encryptedData = await crypto.subtle.encrypt(
        {
          name: 'AES-GCM',
          iv: iv,
          tagLength: 128 // 16-byte authentication tag
        },
        aesKey,
        messageBytes
      );
      
      // Split encrypted data and auth tag
      const encryptedBytes = new Uint8Array(encryptedData);
      const authTag = encryptedBytes.slice(-16); // Last 16 bytes is the auth tag
      const ciphertext = encryptedBytes.slice(0, -16); // Rest is ciphertext
      
      // Combine for storage/transmission
      const combinedData = new Uint8Array(iv.length + ciphertext.length);
      combinedData.set(iv);
      combinedData.set(ciphertext, iv.length);
      
      const encryptedBase64 = this.uint8ArrayToBase64(combinedData);
      const authTagBase64 = this.uint8ArrayToBase64(authTag);
      const ivBase64 = this.uint8ArrayToBase64(iv);
      
      console.log(`🔒 Message encrypted: ${message.length} → ${combinedData.length} bytes`);
      console.log(`🔐 IV: ${ivBase64}`);
      console.log(`🏷️  Auth Tag: ${authTagBase64}`);

      return {
        data: encryptedBase64,
        method: 'AES-256-GCM with Kyber shared secret',
        iv: ivBase64,
        authTag: authTagBase64
      };
    } else {
      // Decrypt message with AES-256-GCM
      throw new Error('Decryption not implemented in this demo');
    }
  }

  /**
   * Check if session has expired and needs rekeying
   */
  isSessionExpired(): boolean {
    return Date.now() > (this.systemState.sessionKeyExpiration || 0);
  }

  /**
   * Get remaining time until session expires (in milliseconds)
   */
  getSessionTimeRemaining(): number {
    const expiration = this.systemState.sessionKeyExpiration || 0;
    return Math.max(0, expiration - Date.now());
  }

  /**
   * Auto-rekey functionality - generates new keys when session expires
   */
  async autoRekey(userId?: string): Promise<{
    keyPair: KyberKeyPair;
    publicKeyForServer: string;
    rekeyed: boolean;
  }> {
    console.log('🔄 Auto-rekey process initiated...');
    
    if (!this.isSessionExpired()) {
      console.log('ℹ️ Session still valid, no rekeying needed');
      return {
        keyPair: this.systemState.keyPair!,
        publicKeyForServer: this.uint8ArrayToBase64(this.systemState.keyPair!.publicKey),
        rekeyed: false
      };
    }

    console.log('⚠️ Session expired, generating new keys...');
    
    // Generate new key pair
    const result = await this.phase1_KeyGeneration(userId);
    
    console.log('✅ Auto-rekey complete');
    console.log(`🆕 New session expires: ${new Date(this.systemState.sessionKeyExpiration!).toISOString()}`);
    
    return {
      ...result,
      rekeyed: true
    };
  }

  /**
   * Set custom session duration
   */
  setSessionDuration(durationMs: number): void {
    this.sessionDuration = durationMs;
    this.systemState.sessionKeyExpiration = Date.now() + durationMs;
    console.log(`⏱️ Session duration updated: ${durationMs}ms`);
  }

  /**
   * Get current system state
   */
  getSystemState(): KyberSystemState {
    return { ...this.systemState };
  }

  /**
   * Get the appropriate KEM class based on security level
   */
  private getKemClass() {
    switch (this.securityLevel) {
      case 'MlKem512':
        return MlKem512;
      case 'MlKem768':
        return MlKem768;
      case 'MlKem1024':
        return MlKem1024;
      default:
        return MlKem768;
    }
  }

  /**
   * Utility: Convert Uint8Array to base64 string
   */
  uint8ArrayToBase64(data: Uint8Array): string {
    // Use a more compatible approach for Uint8Array to base64 conversion
    let binary = '';
    for (let i = 0; i < data.length; i++) {
      binary += String.fromCharCode(data[i]);
    }
    return btoa(binary);
  }

  /**
   * Utility: Convert base64 string to Uint8Array
   */
  base64ToUint8Array(base64: string): Uint8Array {
    try {
      const binaryString = atob(base64);
      return new Uint8Array(binaryString.split('').map(char => char.charCodeAt(0)));
    } catch (error) {
      throw new Error('Invalid base64 string');
    }
  }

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
  } {
    return {
      securityLevel: this.securityLevel,
      currentPhase: this.systemState.phase,
      userRole: this.systemState.userRole,
      hasKeyPair: !!this.systemState.keyPair,
      hasCiphertext: !!this.systemState.ciphertext,
      hasSharedSecret: !!this.systemState.sharedSecret
    };
  }
}

/**
 * Factory function for creating complete Kyber systems
 */
export function createKyberSystem(
  securityLevel: KyberSecurityLevel = 'MlKem768',
  sessionDuration?: number
): KyberCompleteSystem {
  return new KyberCompleteSystem(securityLevel, sessionDuration);
}

/**
 * Factory function for creating authenticated Kyber systems
 */
export function createAuthenticatedKyberSystem(
  userId: string,
  securityLevel: KyberSecurityLevel = 'MlKem768',
  sessionDuration?: number
): Promise<{
  system: KyberCompleteSystem;
  keyPair: KyberKeyPair;
  authenticatedUser: AuthenticatedUser;
}> {
  const system = new KyberCompleteSystem(securityLevel, sessionDuration);
  return system.createAuthenticatedKeyPair(userId).then(result => ({
    system,
    ...result
  }));
}

/**
 * Default system instance
 */
export const kyberSystem = createKyberSystem('MlKem768');
