/**
 * 🔐 CRYSTALS-Kyber Lattice-Based KEM Implementation
 * 
 * ⚠️  IMPORTANT: This is NOT ECDH!
 * 
 * This implementation uses:
 * 🏗️  LATTICE-BASED cryptography (Module-LWE)
 * 🔬  CRYSTALS-Kyber algorithm (ML-KEM768)
 * 🛡️  Post-Quantum secure (NIST Security Level 3)
 * 📊  Pure JavaScript implementation (not WASM)
 * 
 * Key Differences from ECDH:
 * ❌ No elliptic curves
 * ❌ No discrete logarithm problem  
 * ✅ Lattice-based security
 * ✅ Quantum-resistant
 * ✅ NIST PQC Standard
 * 
 * Algorithm Specifications:
 * - Public Key: 1184 bytes (vs 32-64 bytes for ECDH)
 * - Ciphertext: 1088 bytes (vs 32-64 bytes for ECDH)
 * - Shared Secret: 32 bytes
 * - Security: Post-Quantum (vs Classical for ECDH)
 */

import { MlKem768 } from 'crystals-kyber-js';

// Utility functions
export function uint8ArrayToBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('base64');
}

export function base64ToUint8Array(base64: string): Uint8Array {
  return new Uint8Array(Buffer.from(base64, 'base64'));
}

export function arraysEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

// Key Pair interface
export interface KyberKeyPair {
  publicKey: Uint8Array;
  privateKey: Uint8Array;
}

// Encapsulation result interface
export interface EncapsulationResult {
  ciphertext: Uint8Array;
  sharedSecret: Uint8Array;
}

// Main Lattice-Based Kyber KEM class
export class KyberKEM {
  private kem: MlKem768;

  constructor() {
    // 🏗️ CRYSTALS-Kyber: Lattice-based Module-LWE KEM
    // ❌ NOT ECDH: No elliptic curves, no discrete logarithms
    // ✅ Post-Quantum: Secure against quantum computers
    this.kem = new MlKem768();
  }

  /**
   * Generate a new Lattice-Based Kyber key pair
   * Uses Module-LWE problem over lattices (NOT ECDH)
   * @returns Promise<KyberKeyPair> - Public and private keys
   */
  async generateKeyPair(): Promise<KyberKeyPair> {
    console.log('🔐 Generating Lattice-Based Kyber key pair...');
    console.log('⚠️  This is CRYSTALS-Kyber (Module-LWE), NOT ECDH');
    const [publicKey, privateKey] = await this.kem.generateKeyPair();
    console.log('✅ Lattice-based key pair generated successfully');
    console.log(`📤 Public key length: ${publicKey.length} bytes (vs ~32 bytes for ECDH)`);
    console.log(`🔐 Private key length: ${privateKey.length} bytes (vs ~32 bytes for ECDH)`);
    return { publicKey, privateKey };
  }

  /**
   * Lattice-Based Encapsulation using Module-LWE
   * @param recipientPublicKey - The recipient's lattice-based public key
   * @returns Promise<EncapsulationResult> - Ciphertext and shared secret
   */
  async encapsulate(recipientPublicKey: Uint8Array): Promise<EncapsulationResult> {
    console.log('🔐 Starting Lattice-Based Encapsulation...');
    console.log('⚠️  Using CRYSTALS-Kyber Module-LWE (NOT ECDH)');
    console.log(`📥 Using lattice-based public key of length: ${recipientPublicKey.length} bytes`);
    
    const [ciphertext, sharedSecret] = await this.kem.encap(recipientPublicKey);
    
    console.log('✅ Lattice-based encapsulation successful!');
    console.log(`📦 Ciphertext length: ${ciphertext.length} bytes (vs ~32 bytes for ECDH)`);
    console.log(`🔑 Shared secret length: ${sharedSecret.length} bytes`);
    
    return { ciphertext, sharedSecret };
  }

  /**
   * Lattice-Based Decapsulation using Module-LWE
   * @param ciphertext - The received lattice-based ciphertext
   * @param privateKey - The recipient's lattice-based private key
   * @returns Promise<Uint8Array> - The shared secret
   */
  async decapsulate(ciphertext: Uint8Array, privateKey: Uint8Array): Promise<Uint8Array> {
    console.log('🔓 Starting Lattice-Based Decapsulation...');
    console.log('⚠️  Using CRYSTALS-Kyber Module-LWE (NOT ECDH)');
    console.log(`📥 Using lattice-based ciphertext of length: ${ciphertext.length} bytes`);
    console.log(`🔐 Using lattice-based private key of length: ${privateKey.length} bytes`);
    
    const sharedSecret = await this.kem.decap(ciphertext, privateKey);
    
    console.log('✅ Lattice-based decapsulation successful!');
    console.log(`🔑 Shared secret length: ${sharedSecret.length} bytes`);
    
    return sharedSecret;
  }

  /**
   * Verify that two shared secrets match
   * @param secret1 - First shared secret
   * @param secret2 - Second shared secret
   * @returns boolean - True if secrets match
   */
  verifySharedSecret(secret1: Uint8Array, secret2: Uint8Array): boolean {
    const match = arraysEqual(secret1, secret2);
    console.log(`🔍 Verifying shared secrets match: ${match ? '✅ YES' : '❌ NO'}`);
    return match;
  }

  /**
   * Get information about the Lattice-Based Kyber parameters
   */
  getInfo(): object {
    return {
      algorithm: 'ML-KEM768 (CRYSTALS-Kyber)',
      type: '🏗️ LATTICE-BASED (Module-LWE)',
      securityLevel: '🛡️ Post-Quantum Secure (NIST Level 3)',
      warning: '⚠️  NOT ECDH - No elliptic curves!',
      publicKeySize: 1184, // bytes (vs 32-64 for ECDH)
      ciphertextSize: 1088, // bytes (vs 32-64 for ECDH)
      sharedSecretSize: 32, // bytes
      nistLevel: 3,
      quantumResistant: true,
      mathematicalBasis: 'Module Learning With Errors (LWE) over lattices',
      comparison: {
        ecdhPublicKey: '32-64 bytes',
        ecdhCiphertext: '32-64 bytes', 
        kyberPublicKey: '1184 bytes',
        kyberCiphertext: '1088 bytes'
      }
    };
  }
}

// Terminal User class for bidirectional communication
export class TerminalUser {
  private kem: KyberKEM;
  private publicKey!: Uint8Array;
  private privateKey!: Uint8Array;
  private sharedSecrets: { [peerId: string]: Uint8Array } = {};
  private userId: string;

  constructor(userId: string) {
    this.userId = userId;
    this.kem = createKyberKEM();
  }

  async generateKeyPair(): Promise<void> {
    console.log(`🔐 ${this.userId}: Generating Lattice-Based Kyber key pair...`);
    const keyPair = await this.kem.generateKeyPair();
    this.publicKey = keyPair.publicKey;
    this.privateKey = keyPair.privateKey;
    console.log(`✅ ${this.userId}: Lattice-based key pair generated successfully`);
  }

  getPublicKey(): Uint8Array {
    return this.publicKey;
  }

  getPublicKeyBase64(): string {
    return uint8ArrayToBase64(this.publicKey);
  }

  async encapsulate(peerPublicKeyBase64: string, peerId: string): Promise<{ ciphertext: string; sharedSecret: string }> {
    console.log(`🔐 ${this.userId}: Starting encapsulation with ${peerId}...`);
    const peerPublicKey = base64ToUint8Array(peerPublicKeyBase64);
    const result = await this.kem.encapsulate(peerPublicKey);
    
    // Store the shared secret for this peer
    this.sharedSecrets[peerId] = result.sharedSecret;
    
    console.log(`✅ ${this.userId}: Encapsulation successful with ${peerId}!`);
    console.log(`📦 Ciphertext length: ${result.ciphertext.length} bytes`);
    console.log(`🔑 Shared secret length: ${result.sharedSecret.length} bytes`);
    
    return {
      ciphertext: uint8ArrayToBase64(result.ciphertext),
      sharedSecret: uint8ArrayToBase64(result.sharedSecret)
    };
  }

  async decapsulate(ciphertextBase64: string, peerId: string): Promise<string> {
    console.log(`🔓 ${this.userId}: Starting decapsulation from ${peerId}...`);
    const ciphertext = base64ToUint8Array(ciphertextBase64);
    
    const sharedSecret = await this.kem.decapsulate(ciphertext, this.privateKey);
    
    // Store the shared secret for this peer
    this.sharedSecrets[peerId] = sharedSecret;
    
    console.log(`✅ ${this.userId}: Decapsulation successful from ${peerId}!`);
    console.log(`🔑 Shared secret length: ${sharedSecret.length} bytes`);
    
    return uint8ArrayToBase64(sharedSecret);
  }

  getSharedSecret(peerId: string): string | null {
    const secret = this.sharedSecrets[peerId];
    return secret ? uint8ArrayToBase64(secret) : null;
  }

  verifySharedSecret(peerId: string, theirSecretBase64: string): boolean {
    const mySecret = this.sharedSecrets[peerId];
    if (!mySecret) return false;
    
    const theirSecret = base64ToUint8Array(theirSecretBase64);
    const match = arraysEqual(mySecret, theirSecret);
    
    console.log(`🔍 ${this.userId}: Verifying shared secret with ${peerId}: ${match ? '✅ MATCH' : '❌ NO MATCH'}`);
    return match;
  }

  getAllSharedSecrets(): { [peerId: string]: string } {
    const result: { [peerId: string]: string } = {};
    for (const peerId in this.sharedSecrets) {
      result[peerId] = uint8ArrayToBase64(this.sharedSecrets[peerId]);
    }
    return result;
  }

  clearSharedSecret(peerId?: string): void {
    if (peerId) {
      delete this.sharedSecrets[peerId];
      console.log(`🗑️ ${this.userId}: Cleared shared secret with ${peerId}`);
    } else {
      this.sharedSecrets = {};
      console.log(`🗑️ ${this.userId}: Cleared all shared secrets`);
    }
  }

  getInfo(): object {
    return this.kem.getInfo();
  }

  // Load/save functionality for persistence
  exportKeys(): { publicKey: string; privateKey: string } {
    return {
      publicKey: uint8ArrayToBase64(this.publicKey),
      privateKey: uint8ArrayToBase64(this.privateKey)
    };
  }

  importKeys(keys: { publicKey: string; privateKey: string }): void {
    this.publicKey = base64ToUint8Array(keys.publicKey);
    this.privateKey = base64ToUint8Array(keys.privateKey);
    console.log(`🔑 ${this.userId}: Keys imported successfully`);
  }
}

// Factory function for easy instantiation
export function createKyberKEM(): KyberKEM {
  return new KyberKEM();
}

// Factory function for creating terminal users
export function createTerminalUser(userId: string): TerminalUser {
  return new TerminalUser(userId);
}

// Export the MlKem768 class for direct use if needed
export { MlKem768 };
