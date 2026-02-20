import { MlKem768, MlKem1024, MlKem512 } from 'crystals-kyber-js';
export class KyberCrypto {
    constructor(securityLevel = 'MlKem768') {
        this.securityLevel = securityLevel;
    }
    getKyberInstance() {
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
    async generateKeyPair() {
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
    async encapsulate(publicKey) {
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
    async decapsulate(ciphertext, privateKey) {
        const kyber = new (this.getKyberInstance())();
        return await kyber.decap(ciphertext, privateKey);
    }
    /**
     * Convert Uint8Array to base64 string for storage/transmission
     */
    uint8ArrayToBase64(data) {
        return btoa(String.fromCharCode(...data));
    }
    /**
     * Convert base64 string back to Uint8Array
     */
    base64ToUint8Array(base64) {
        const binaryString = atob(base64);
        return new Uint8Array(binaryString.split('').map(char => char.charCodeAt(0)));
    }
    /**
     * Serialize key pair for storage
     */
    serializeKeyPair(keyPair) {
        return {
            publicKey: this.uint8ArrayToBase64(keyPair.publicKey),
            privateKey: this.uint8ArrayToBase64(keyPair.privateKey)
        };
    }
    /**
     * Deserialize key pair from storage
     */
    deserializeKeyPair(serialized) {
        return {
            publicKey: this.base64ToUint8Array(serialized.publicKey),
            privateKey: this.base64ToUint8Array(serialized.privateKey)
        };
    }
    /**
     * Serialize ciphertext for transmission
     */
    serializeCiphertext(ciphertext) {
        return {
            ciphertext: this.uint8ArrayToBase64(ciphertext.ciphertext),
            sharedSecret: this.uint8ArrayToBase64(ciphertext.sharedSecret)
        };
    }
    /**
     * Deserialize ciphertext from transmission
     */
    deserializeCiphertext(serialized) {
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
export const encapsulateSecret = (publicKey) => kyberCrypto.encapsulate(publicKey);
export const decapsulateSecret = (ciphertext, privateKey) => kyberCrypto.decapsulate(ciphertext, privateKey);
