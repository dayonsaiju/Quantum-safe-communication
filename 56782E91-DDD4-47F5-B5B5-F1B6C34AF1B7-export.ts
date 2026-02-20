/**
 * Kyber Server API Interface
 * Handles the server-side relay functionality for the complete Kyber system
 * 
 * Server only relays data — it never learns the secret key.
 */

export interface KyberServerAPI {
  // User A (Receiver) uploads public key
  uploadPublicKey(userId: string, publicKey: string): Promise<{ success: boolean; keyId: string }>;
  
  // User B (Sender) downloads User A's public key
  getPublicKey(userId: string): Promise<{ publicKey: string | null; error?: string }>;
  
  // User B sends ciphertext to User A
  sendCiphertext(fromUserId: string, toUserId: string, ciphertext: string): Promise<{ success: boolean; messageId: string }>;
  
  // User A retrieves ciphertext
  getCiphertext(userId: string): Promise<{ ciphertext: string | null; fromUserId?: string; messageId?: string }>;
  
  // Delete sensitive data after use
  deletePublicKey(userId: string): Promise<{ success: boolean }>;
  deleteCiphertext(messageId: string): Promise<{ success: boolean }>;
}

/**
 * Mock Server Implementation for Development
 * In production, replace with actual server API calls
 */
export class MockKyberServer implements KyberServerAPI {
  private publicKeyStore = new Map<string, { publicKey: string; timestamp: number }>();
  private ciphertextStore = new Map<string, { 
    ciphertext: string; 
    fromUserId: string; 
    toUserId: string; 
    timestamp: number;
    messageId: string;
  }>();

  async uploadPublicKey(userId: string, publicKey: string): Promise<{ success: boolean; keyId: string }> {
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

  async getPublicKey(userId: string): Promise<{ publicKey: string | null; error?: string }> {
    console.log(`🌐 Server: User ${userId} requesting public key...`);
    
    const keyData = this.publicKeyStore.get(userId);
    
    if (!keyData) {
      console.log(`❌ Server: No public key found for user ${userId}`);
      return { publicKey: null, error: 'Public key not found' };
    }
    
    console.log(`✅ Server: Public key retrieved for user ${userId}`);
    return { publicKey: keyData.publicKey };
  }

  async sendCiphertext(fromUserId: string, toUserId: string, ciphertext: string): Promise<{ success: boolean; messageId: string }> {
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

  async getCiphertext(userId: string): Promise<{ ciphertext: string | null; fromUserId?: string; messageId?: string }> {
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

  async deletePublicKey(userId: string): Promise<{ success: boolean }> {
    console.log(`🌐 Server: Deleting public key for user ${userId}...`);
    
    const deleted = this.publicKeyStore.delete(userId);
    
    if (deleted) {
      console.log(`✅ Server: Public key deleted for user ${userId}`);
    } else {
      console.log(`❌ Server: No public key found to delete for user ${userId}`);
    }
    
    return { success: deleted };
  }

  async deleteCiphertext(messageId: string): Promise<{ success: boolean }> {
    console.log(`🌐 Server: Deleting ciphertext ${messageId}...`);
    
    const deleted = this.ciphertextStore.delete(messageId);
    
    if (deleted) {
      console.log(`✅ Server: Ciphertext ${messageId} deleted`);
    } else {
      console.log(`❌ Server: Ciphertext ${messageId} not found`);
    }
    
    return { success: deleted };
  }

  // Utility methods for testing
  getStoredKeysCount(): number {
    return this.publicKeyStore.size;
  }

  getStoredCiphertextsCount(): number {
    return this.ciphertextStore.size;
  }

  clearAll(): void {
    this.publicKeyStore.clear();
    this.ciphertextStore.clear();
    console.log('🧹 Server: All data cleared');
  }
}

/**
 * Production Server API Client
 * Replace with your actual API endpoints
 */
export class ProductionKyberServer implements KyberServerAPI {
  private baseUrl: string;

  constructor(baseUrl: string = '/api/kyber') {
    this.baseUrl = baseUrl;
  }

  async uploadPublicKey(userId: string, publicKey: string): Promise<{ success: boolean; keyId: string }> {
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

  async getPublicKey(userId: string): Promise<{ publicKey: string | null; error?: string }> {
    const response = await fetch(`${this.baseUrl}/keys/${userId}`);
    
    if (response.status === 404) {
      return { publicKey: null, error: 'Public key not found' };
    }
    
    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }
    
    return response.json();
  }

  async sendCiphertext(fromUserId: string, toUserId: string, ciphertext: string): Promise<{ success: boolean; messageId: string }> {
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

  async getCiphertext(userId: string): Promise<{ ciphertext: string | null; fromUserId?: string; messageId?: string }> {
    const response = await fetch(`${this.baseUrl}/ciphertext/${userId}`);
    
    if (response.status === 404) {
      return { ciphertext: null };
    }
    
    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }
    
    return response.json();
  }

  async deletePublicKey(userId: string): Promise<{ success: boolean }> {
    const response = await fetch(`${this.baseUrl}/keys/${userId}`, {
      method: 'DELETE'
    });
    
    return response.ok ? { success: true } : { success: false };
  }

  async deleteCiphertext(messageId: string): Promise<{ success: boolean }> {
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
