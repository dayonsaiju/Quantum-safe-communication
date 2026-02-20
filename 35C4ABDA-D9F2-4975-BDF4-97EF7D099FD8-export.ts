import { MlKem768, MlKem1024, MlKem512 } from 'crystals-kyber-js';

export type KyberSecurityLevel = 'MlKem512' | 'MlKem768' | 'MlKem1024';

export interface KyberKeyPair {
  publicKey: Uint8Array;
  privateKey: Uint8Array;
}

export interface KyberCiphertext {
  ciphertext: Uint8Array;
  sharedSecret: Uint8Array;
}

export class KyberCrypto {
  private securityLevel: KyberSecurityLevel;

  constructor(securityLevel: KyberSecurityLevel = 'MlKem768') {
    this.securityLevel = securityLevel;
  }

  private getKyberInstance() {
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
   * Generate a new Kyber key pair
   */
  async generateKeyPair(): Promise<KyberKeyPair> {
    const kyber = new (this.getKyberInstance())();
    const keyPair = await kyber.generateKeyPair();
    
    return {
      publicKey: keyPair[0],
      privateKey: keyPair[1]
    };
  }

  /**
   * Encapsulate a shared secret using the recipient's public key
   */
  async encapsulate(publicKey: Uint8Array): Promise<KyberCiphertext> {
    const kyber = new (this.getKyberInstance())();
    const result = await kyber.encap(publicKey);
    
    return {
      ciphertext: result[0],
      sharedSecret: result[1]
    };
  }

  /**
   * Decapsulate the shared secret using the private key
   */
  async decapsulate(ciphertext: Uint8Array, privateKey: Uint8Array): Promise<Uint8Array> {
    const kyber = new (this.getKyberInstance())();
    return await kyber.decap(ciphertext, privateKey);
  }

  /**
   * Convert Uint8Array to base64 string for storage/transmission
   */
  uint8ArrayToBase64(data: Uint8Array): string {
    return btoa(String.fromCharCode(...data));
  }

  /**
   * Convert base64 string back to Uint8Array
   */
  base64ToUint8Array(base64: string): Uint8Array {
    const binaryString = atob(base64);
    return new Uint8Array(binaryString.split('').map(char => char.charCodeAt(0)));
  }

  /**
   * Serialize key pair for storage
   */
  serializeKeyPair(keyPair: KyberKeyPair): { publicKey: string; privateKey: string } {
    return {
      publicKey: this.uint8ArrayToBase64(keyPair.publicKey),
      privateKey: this.uint8ArrayToBase64(keyPair.privateKey)
    };
  }

  /**
   * Deserialize key pair from storage
   */
  deserializeKeyPair(serialized: { publicKey: string; privateKey: string }): KyberKeyPair {
    return {
      publicKey: this.base64ToUint8Array(serialized.publicKey),
      privateKey: this.base64ToUint8Array(serialized.privateKey)
    };
  }

  /**
   * Serialize ciphertext for transmission
   */
  serializeCiphertext(ciphertext: KyberCiphertext): { ciphertext: string; sharedSecret: string } {
    return {
      ciphertext: this.uint8ArrayToBase64(ciphertext.ciphertext),
      sharedSecret: this.uint8ArrayToBase64(ciphertext.sharedSecret)
    };
  }

  /**
   * Deserialize ciphertext from transmission
   */
  deserializeCiphertext(serialized: { ciphertext: string; sharedSecret: string }): KyberCiphertext {
    return {
      ciphertext: this.base64ToUint8Array(serialized.ciphertext),
      sharedSecret: this.base64ToUint8Array(serialized.sharedSecret)
    };
  }
}

/**
 * Default Kyber instance with Kyber768 security level
 */
export const kyberCrypto = new KyberCrypto('MlKem768');

/**
 * Convenience functions for quick operations
 */
export const generateKyberKeys = () => kyberCrypto.generateKeyPair();
export const encapsulateSecret = (publicKey: Uint8Array) => kyberCrypto.encapsulate(publicKey);
export const decapsulateSecret = (ciphertext: Uint8Array, privateKey: Uint8Array) => 
  kyberCrypto.decapsulate(ciphertext, privateKey);
