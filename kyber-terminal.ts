/**
 * 🔐 CRYSTALS-Kyber Terminal User Module
 * 
 * Unified terminal user using optimized separate modules
 * Lattice-Based Module-LWE Cryptography (NOT ECDH)
 */

import { createKeyGenerator, KyberKeyGenerator, KyberKeyPair } from './kyber-keygen';
import { createEncapsulator, KyberEncapsulator, EncapsulationResult } from './kyber-encapsulate';
import { createDecapsulator, KyberDecapsulator } from './kyber-decapsulate';

// Utility functions
function uint8ArrayToBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('base64');
}

function base64ToUint8Array(base64: string): Uint8Array {
  return new Uint8Array(Buffer.from(base64, 'base64'));
}

// Optimized Terminal User class
export class TerminalUser {
  private keyGenerator: KyberKeyGenerator;
  private encapsulator: KyberEncapsulator;
  private decapsulator: KyberDecapsulator;
  private publicKey!: Uint8Array;
  private privateKey!: Uint8Array;
  private sharedSecrets: { [peerId: string]: Uint8Array } = {};
  private userId: string;

  constructor(userId: string) {
    this.userId = userId;
    
    // Initialize optimized modules
    this.keyGenerator = createKeyGenerator();
    this.encapsulator = createEncapsulator();
    this.decapsulator = createDecapsulator();
  }

  /**
   * Generate a new Lattice-Based Kyber key pair
   * Optimized for performance during login
   */
  async generateKeyPair(): Promise<void> {
    console.log(`🔐 ${this.userId}: Generating Lattice-Based Kyber key pair...`);
    const keyPair = await this.keyGenerator.generateKeyPair();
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

  /**
   * Optimized encapsulation using dedicated module
   * @param peerPublicKeyBase64 - The peer's public key in Base64
   * @param peerId - The peer identifier
   * @returns Promise<{ ciphertext: string; sharedSecret: string }> - Base64 encoded results
   */
  async encapsulate(peerPublicKeyBase64: string, peerId: string): Promise<{ ciphertext: string; sharedSecret: string }> {
    console.log(`🔐 ${this.userId}: Starting encapsulation with ${peerId}...`);
    const peerPublicKey = base64ToUint8Array(peerPublicKeyBase64);
    const result = await this.encapsulator.encapsulate(peerPublicKey);
    
    // Store the shared secret for this peer
    this.sharedSecrets[peerId] = result.sharedSecret;
    
    console.log(`✅ ${this.userId}: Encapsulation successful with ${peerId}!`);
    console.log(`📦 Ciphertext length: ${result.ciphertext.length} bytes`);
    console.log(`🔑 Shared secret length: ${result.sharedSecret.length} bytes`);
    
    return this.encapsulator.resultToBase64(result);
  }

  /**
   * Optimized decapsulation using dedicated module
   * @param ciphertextBase64 - The received ciphertext in Base64
   * @param peerId - The peer identifier
   * @returns Promise<string> - Base64 encoded shared secret
   */
  async decapsulate(ciphertextBase64: string, peerId: string): Promise<string> {
    console.log(`🔓 ${this.userId}: Starting decapsulation from ${peerId}...`);
    const ciphertext = base64ToUint8Array(ciphertextBase64);
    
    const sharedSecret = await this.decapsulator.decapsulate(ciphertext, this.privateKey);
    
    // Store the shared secret for this peer
    this.sharedSecrets[peerId] = sharedSecret;
    
    console.log(`✅ ${this.userId}: Decapsulation successful from ${peerId}!`);
    console.log(`🔑 Shared secret length: ${sharedSecret.length} bytes`);
    
    return this.decapsulator.sharedSecretToBase64(sharedSecret);
  }

  getSharedSecret(peerId: string): string | null {
    const secret = this.sharedSecrets[peerId];
    return secret ? uint8ArrayToBase64(secret) : null;
  }

  /**
   * Verify shared secret using optimized decapsulation module
   * @param peerId - The peer identifier
   * @param theirSecretBase64 - Their shared secret in Base64
   * @returns boolean - True if secrets match
   */
  verifySharedSecret(peerId: string, theirSecretBase64: string): boolean {
    const mySecret = this.sharedSecrets[peerId];
    if (!mySecret) return false;
    
    const match = this.decapsulator.verifySharedSecretFromBase64(
      uint8ArrayToBase64(mySecret),
      theirSecretBase64
    );
    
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
      },
      modules: {
        keygen: 'kyber-keygen.ts (Optimized for key generation)',
        encapsulate: 'kyber-encapsulate.ts (Optimized for encapsulation)',
        decapsulate: 'kyber-decapsulate.ts (Optimized for decapsulation)'
      }
    };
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

// Factory function for creating terminal users
export function createTerminalUser(userId: string): TerminalUser {
  return new TerminalUser(userId);
}
