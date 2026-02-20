/**
 * Example usage of Crystalis Kyber implementation
 *
 * This file demonstrates how to use the Kyber crypto functions
 * in various scenarios within your application.
 */
import { useState, useEffect } from 'react';
import { kyberCrypto, generateKyberKeys, encapsulateSecret, decapsulateSecret } from './kyber';
import { kyberStorage } from './kyber-storage';
// Example 1: Basic Key Generation and Exchange
export async function basicKeyExchange() {
    console.log('=== Basic Key Exchange ===');
    // Alice generates a key pair
    const aliceKeyPair = await generateKyberKeys();
    console.log('Alice generated key pair');
    // Bob generates a key pair
    const bobKeyPair = await generateKyberKeys();
    console.log('Bob generated key pair');
    // Alice wants to send a secret to Bob
    // She uses Bob's public key to encapsulate a shared secret
    const aliceToBob = await encapsulateSecret(bobKeyPair.publicKey);
    console.log('Alice encapsulated secret for Bob');
    // Bob decapsulates the secret using his private key
    const bobSharedSecret = await decapsulateSecret(aliceToBob.ciphertext, bobKeyPair.privateKey);
    console.log('Bob decapsulated the secret');
    // Verify both have the same shared secret
    const secretsMatch = aliceToBob.sharedSecret === bobSharedSecret;
    console.log('Shared secrets match:', secretsMatch);
    return {
        aliceKeyPair,
        bobKeyPair,
        ciphertext: aliceToBob.ciphertext,
        sharedSecret: bobSharedSecret
    };
}
// Example 2: Storing Keys in Local Storage
export async function persistentKeyManagement() {
    console.log('=== Persistent Key Management ===');
    // Generate and store a key pair
    const keyPair = await generateKyberKeys();
    const keyId = kyberStorage.storeKeyPair(keyPair);
    console.log('Key pair stored with ID:', keyId);
    // Retrieve the key pair later
    const retrievedKeyPair = kyberStorage.getKeyPair(keyId);
    console.log('Key pair retrieved:', retrievedKeyPair ? 'Success' : 'Failed');
    // List all stored key pairs
    const allKeys = kyberStorage.getAllStoredKeyPairs();
    console.log('Total stored key pairs:', allKeys.length);
    return { keyId, keyPair };
}
// Example 3: Secure Message Exchange
export class SecureMessenger {
    constructor() {
        this.keyPair = null;
        this.keyId = null;
    }
    async initialize() {
        // Generate or load existing keys
        const existingKeys = kyberStorage.getAllStoredKeyPairs();
        if (existingKeys.length > 0) {
            // Use the first existing key pair
            this.keyId = existingKeys[0].id;
            this.keyPair = kyberStorage.getKeyPair(this.keyId);
            console.log('Loaded existing key pair:', this.keyId);
        }
        else {
            // Generate new key pair
            this.keyPair = await generateKyberKeys();
            this.keyId = kyberStorage.storeKeyPair(this.keyPair);
            console.log('Generated new key pair:', this.keyId);
        }
    }
    getPublicKey() {
        return this.keyPair?.publicKey || null;
    }
    async encryptMessage(recipientPublicKey, message) {
        if (!this.keyPair)
            throw new Error('Messenger not initialized');
        // Generate shared secret
        const kemResult = await encapsulateSecret(recipientPublicKey);
        // Use the shared secret to encrypt the message (simple XOR for demo)
        const messageBytes = new TextEncoder().encode(message);
        const encryptedBytes = new Uint8Array(messageBytes.length);
        for (let i = 0; i < messageBytes.length; i++) {
            encryptedBytes[i] = messageBytes[i] ^ kemResult.sharedSecret[i % kemResult.sharedSecret.length];
        }
        // Store the ciphertext for later decryption
        const cipherId = kyberStorage.storeCiphertext(kemResult);
        return {
            ciphertext: kemResult.ciphertext,
            encryptedMessage: btoa(String.fromCharCode(...encryptedBytes))
        };
    }
    async decryptMessage(ciphertext, encryptedMessage) {
        if (!this.keyPair)
            throw new Error('Messenger not initialized');
        // Recover shared secret
        const sharedSecret = await decapsulateSecret(ciphertext, this.keyPair.privateKey);
        // Decrypt the message
        const encryptedBytes = Uint8Array.from(atob(encryptedMessage), c => c.charCodeAt(0));
        const decryptedBytes = new Uint8Array(encryptedBytes.length);
        for (let i = 0; i < encryptedBytes.length; i++) {
            decryptedBytes[i] = encryptedBytes[i] ^ sharedSecret[i % sharedSecret.length];
        }
        return new TextDecoder().decode(decryptedBytes);
    }
}
// Example 4: Integration with React Components
export const useSecureMessaging = () => {
    const [messenger] = useState(() => new SecureMessenger());
    const [isInitialized, setIsInitialized] = useState(false);
    useEffect(() => {
        messenger.initialize().then(() => setIsInitialized(true));
    }, [messenger]);
    return { messenger, isInitialized };
};
// Example 5: API Integration
export class KyberAPI {
    static async sharePublicKey(userId, publicKey) {
        // Send public key to server
        const response = await fetch('/api/keys', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId,
                publicKey: kyberCrypto.uint8ArrayToBase64(publicKey)
            })
        });
        return response.json();
    }
    static async getPublicKey(userId) {
        // Retrieve public key from server
        const response = await fetch(`/api/keys/${userId}`);
        if (!response.ok)
            return null;
        const data = await response.json();
        return kyberCrypto.base64ToUint8Array(data.publicKey);
    }
    static async sendEncryptedMessage(recipientId, message) {
        // Get recipient's public key
        const recipientPublicKey = await this.getPublicKey(recipientId);
        if (!recipientPublicKey)
            throw new Error('Recipient public key not found');
        // Encrypt message
        const messenger = new SecureMessenger();
        await messenger.initialize();
        const result = await messenger.encryptMessage(recipientPublicKey, message);
        return {
            ciphertext: kyberCrypto.uint8ArrayToBase64(result.ciphertext),
            encryptedMessage: result.encryptedMessage
        };
    }
}
// Example 6: Key Rotation
export class KeyRotationManager {
    static async rotateKeys() {
        console.log('Starting key rotation...');
        // Generate new key pair
        const newKeyPair = await generateKyberKeys();
        const newKeyId = kyberStorage.storeKeyPair(newKeyPair);
        // Get old key pairs
        const oldKeys = kyberStorage.getAllStoredKeyPairs();
        // In a real application, you would:
        // 1. Update the public key on the server
        // 2. Notify contacts of the new key
        // 3. Re-encrypt any pending messages with the new key
        // 4. Archive old keys for decryption of historical messages
        console.log(`Key rotation complete. New key ID: ${newKeyId}`);
        console.log(`Old keys to archive: ${oldKeys.length - 1}`);
        return newKeyId;
    }
}
// Example usage in your application:
export const exampleUsage = async () => {
    // Basic key exchange
    await basicKeyExchange();
    // Persistent storage
    await persistentKeyManagement();
    // Secure messaging
    const messenger = new SecureMessenger();
    await messenger.initialize();
    const publicKey = messenger.getPublicKey();
    if (publicKey) {
        const encrypted = await messenger.encryptMessage(publicKey, 'Hello, secure world!');
        const decrypted = await messenger.decryptMessage(encrypted.ciphertext, encrypted.encryptedMessage);
        console.log('Decrypted message:', decrypted);
    }
    // Key rotation
    await KeyRotationManager.rotateKeys();
};
