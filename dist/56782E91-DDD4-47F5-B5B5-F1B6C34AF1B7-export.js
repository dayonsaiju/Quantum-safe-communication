/**
 * Kyber Server API Interface
 * Handles the server-side relay functionality for the complete Kyber system
 *
 * Server only relays data — it never learns the secret key.
 */
/**
 * Mock Server Implementation for Development
 * In production, replace with actual server API calls
 */
export class MockKyberServer {
    constructor() {
        this.publicKeyStore = new Map();
        this.ciphertextStore = new Map();
    }
    async uploadPublicKey(userId, publicKey) {
        console.log(`🌐 Server: User ${userId} uploading public key...`);
        // Store the public key
        this.publicKeyStore.set(userId, {
            publicKey,
            timestamp: Date.now()
        });
        const keyId = `key_${userId}_${Date.now()}`;
        console.log(`✅ Server: Public key stored for user ${userId} (ID: ${keyId})`);
        return { success: true, keyId };
    }
    async getPublicKey(userId) {
        console.log(`🌐 Server: User ${userId} requesting public key...`);
        const keyData = this.publicKeyStore.get(userId);
        if (!keyData) {
            console.log(`❌ Server: No public key found for user ${userId}`);
            return { publicKey: null, error: 'Public key not found' };
        }
        console.log(`✅ Server: Public key retrieved for user ${userId}`);
        return { publicKey: keyData.publicKey };
    }
    async sendCiphertext(fromUserId, toUserId, ciphertext) {
        console.log(`🌐 Server: User ${fromUserId} sending ciphertext to ${toUserId}...`);
        const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        // Store the ciphertext
        this.ciphertextStore.set(messageId, {
            ciphertext,
            fromUserId,
            toUserId,
            timestamp: Date.now(),
            messageId
        });
        console.log(`✅ Server: Ciphertext stored (ID: ${messageId})`);
        console.log(`📦 Server: Ciphertext size: ${ciphertext.length} characters`);
        return { success: true, messageId };
    }
    async getCiphertext(userId) {
        console.log(`🌐 Server: User ${userId} checking for ciphertext...`);
        // Find ciphertext for this user
        for (const [messageId, data] of this.ciphertextStore.entries()) {
            if (data.toUserId === userId) {
                console.log(`✅ Server: Found ciphertext from ${data.fromUserId} for ${userId}`);
                // Return the ciphertext
                const result = {
                    ciphertext: data.ciphertext,
                    fromUserId: data.fromUserId,
                    messageId: data.messageId
                };
                return result;
            }
        }
        console.log(`📭 Server: No ciphertext found for user ${userId}`);
        return { ciphertext: null };
    }
    async deletePublicKey(userId) {
        console.log(`🌐 Server: Deleting public key for user ${userId}...`);
        const deleted = this.publicKeyStore.delete(userId);
        if (deleted) {
            console.log(`✅ Server: Public key deleted for user ${userId}`);
        }
        else {
            console.log(`❌ Server: No public key found to delete for user ${userId}`);
        }
        return { success: deleted };
    }
    async deleteCiphertext(messageId) {
        console.log(`🌐 Server: Deleting ciphertext ${messageId}...`);
        const deleted = this.ciphertextStore.delete(messageId);
        if (deleted) {
            console.log(`✅ Server: Ciphertext ${messageId} deleted`);
        }
        else {
            console.log(`❌ Server: Ciphertext ${messageId} not found`);
        }
        return { success: deleted };
    }
    // Utility methods for testing
    getStoredKeysCount() {
        return this.publicKeyStore.size;
    }
    getStoredCiphertextsCount() {
        return this.ciphertextStore.size;
    }
    clearAll() {
        this.publicKeyStore.clear();
        this.ciphertextStore.clear();
        console.log('🧹 Server: All data cleared');
    }
}
/**
 * Production Server API Client
 * Replace with your actual API endpoints
 */
export class ProductionKyberServer {
    constructor(baseUrl = '/api/kyber') {
        this.baseUrl = baseUrl;
    }
    async uploadPublicKey(userId, publicKey) {
        const response = await fetch(`${this.baseUrl}/keys`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, publicKey })
        });
        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }
        return response.json();
    }
    async getPublicKey(userId) {
        const response = await fetch(`${this.baseUrl}/keys/${userId}`);
        if (response.status === 404) {
            return { publicKey: null, error: 'Public key not found' };
        }
        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }
        return response.json();
    }
    async sendCiphertext(fromUserId, toUserId, ciphertext) {
        const response = await fetch(`${this.baseUrl}/ciphertext`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fromUserId, toUserId, ciphertext })
        });
        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }
        return response.json();
    }
    async getCiphertext(userId) {
        const response = await fetch(`${this.baseUrl}/ciphertext/${userId}`);
        if (response.status === 404) {
            return { ciphertext: null };
        }
        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }
        return response.json();
    }
    async deletePublicKey(userId) {
        const response = await fetch(`${this.baseUrl}/keys/${userId}`, {
            method: 'DELETE'
        });
        return response.ok ? { success: true } : { success: false };
    }
    async deleteCiphertext(messageId) {
        const response = await fetch(`${this.baseUrl}/ciphertext/${messageId}`, {
            method: 'DELETE'
        });
        return response.ok ? { success: true } : { success: false };
    }
}
/**
 * Server instance for use in the application
 */
export const kyberServer = new MockKyberServer(); // Use ProductionKyberServer in production
