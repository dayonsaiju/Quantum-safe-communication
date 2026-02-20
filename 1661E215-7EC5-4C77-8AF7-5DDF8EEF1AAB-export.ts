/**
 * Example usage of Enhanced Crystalis Kyber implementation
 * 
 * This file demonstrates how to use the enhanced Kyber crypto functions
 * with all security improvements (AES-256-GCM, authentication, session management)
 */

import { 
  KyberCompleteSystem,
  createKyberSystem,
  createAuthenticatedKyberSystem,
  KyberKeyPair,
  KyberCiphertext 
} from './0494702D-2324-4FA6-9867-C6303D8480F5-export';
import { kyberStorage } from './8C1A73F0-1732-4CBD-BE38-7DEE8A965186-export';

// Example 1: Basic Key Generation and Exchange
export async function basicKeyExchange() {
  console.log('=== Basic Key Exchange ===');
  
  // Create Kyber system
  const kyber = createKyberSystem('MlKem768');
  
  // Alice generates a key pair
  const aliceKeyGen = await kyber.phase1_KeyGeneration('alice');
  console.log('Alice generated key pair');
  
  // Bob generates a key pair
  const bobKyber = createKyberSystem('MlKem768');
  const bobKeyGen = await bobKyber.phase1_KeyGeneration('bob');
  console.log('Bob generated key pair');
  
  // Alice wants to send a secret to Bob
  // She uses Bob's public key to encapsulate a shared secret
  const aliceToBob = await kyber.phase2_Encapsulation(bobKeyGen.publicKeyForServer);
  console.log('Alice encapsulated secret for Bob');
  
  // Bob decapsulates the secret using his private key
  const bobSharedSecret = await bobKyber.phase3_Decapsulation(
    aliceToBob.ciphertextForServer, 
    bobKeyGen.keyPair.privateKey
  );
  console.log('Bob decapsulated the secret');
  
  // Verify both have the same shared secret
  const secretsMatch = aliceToBob.sharedSecret === bobSharedSecret.sharedSecret;
  console.log('Shared secrets match:', secretsMatch);
  
  return {
    aliceKeyPair: aliceKeyGen.keyPair,
    bobKeyPair: bobKeyGen.keyPair,
    ciphertext: aliceToBob.ciphertext,
    sharedSecret: bobSharedSecret.sharedSecret
  };
}

// Example 2: Authenticated Key Exchange
export async function authenticatedKeyExchange() {
  console.log('=== Authenticated Key Exchange ===');
  
  // Create authenticated system for Alice
  const { system: aliceSystem, keyPair: aliceKeyPair, authenticatedUser: aliceAuth } = 
    await createAuthenticatedKyberSystem('alice', 'MlKem768');
  
  // Create authenticated system for Bob
  const { system: bobSystem, keyPair: bobKeyPair, authenticatedUser: bobAuth } = 
    await createAuthenticatedKyberSystem('bob', 'MlKem768');
  
  console.log('Alice and Bob authenticated successfully');
  
  // Alice sends message to Bob with validation
  const encapsResult = await aliceSystem.phase2_Encapsulation(
    aliceSystem.uint8ArrayToBase64(bobKeyPair.publicKey)
  );
  
  console.log('Encapsulation with validation passed');
  
  return {
    aliceKeyPair,
    bobKeyPair,
    encapsResult,
    aliceAuth,
    bobAuth
  };
}

// Example 3: Session Management and Auto-Rekeying
export async function sessionManagement() {
  console.log('=== Session Management ===');
  
  // Create system with 30-second session for demo
  const kyber = createKyberSystem('MlKem768', 30000); // 30 seconds
  
  const keyGen = await kyber.phase1_KeyGeneration('user123');
  console.log('Session created');
  
  // Check session status
  console.log('Session expired:', kyber.isSessionExpired());
  console.log('Time remaining:', kyber.getSessionTimeRemaining(), 'ms');
  
  // Wait for session to expire (in real scenario, this would be time-based)
  // For demo, let's show auto-rekey functionality
  const rekeyResult = await kyber.autoRekey('user123');
  console.log('Auto-rekey result:', rekeyResult.rekeyed);
  
  return {
    originalKeyPair: keyGen.keyPair,
    rekeyedKeyPair: rekeyResult.keyPair,
    wasRekeyed: rekeyResult.rekeyed
  };
}

// Example 4: AES-256-GCM Encryption
export async function secureCommunication() {
  console.log('=== Secure Communication with AES-256-GCM ===');
  
  const kyber = createKyberSystem('MlKem768');
  
  // Generate key pair and establish shared secret
  const keyGen = await kyber.phase1_KeyGeneration('sender');
  const encaps = await kyber.phase2_Encapsulation(keyGen.publicKeyForServer);
  
  // Encrypt message using AES-256-GCM
  const message = "This is a secret message with AES-256-GCM encryption!";
  const encrypted = await kyber.phase4_SecureCommunication(message, encaps.sharedSecret);
  
  console.log('Message encrypted with AES-256-GCM');
  console.log('Method:', encrypted.method);
  console.log('IV:', encrypted.iv);
  console.log('Auth Tag:', encrypted.authTag);
  
  return {
    originalMessage: message,
    encryptedData: encrypted.data,
    encryptionMethod: encrypted.method,
    iv: encrypted.iv,
    authTag: encrypted.authTag
  };
}

// Example 5: Storage Integration
export async function storageIntegration() {
  console.log('=== Storage Integration ===');
  
  const kyber = createKyberSystem('MlKem768');
  
  // Generate and store key pair
  const keyGen = await kyber.phase1_KeyGeneration('user123');
  const keyId = kyberStorage.storeKeyPair(keyGen.keyPair, 'MlKem768');
  console.log('Key pair stored with ID:', keyId);
  
  // Retrieve the key pair
  const retrievedKeyPair = kyberStorage.getKeyPair(keyId);
  console.log('Key pair retrieved:', retrievedKeyPair ? 'Success' : 'Failed');
  
  // Generate and store ciphertext
  const encaps = await kyber.phase2_Encapsulation(keyGen.publicKeyForServer);
  const cipherId = kyberStorage.storeCiphertext(encaps.ciphertext);
  console.log('Ciphertext stored with ID:', cipherId);
  
  // Get storage statistics
  const stats = kyberStorage.getStorageStats();
  console.log('Storage stats:', stats);
  
  return {
    keyId,
    cipherId,
    storageStats: stats
  };
}

// Example 6: Complete Workflow
export async function completeWorkflow() {
  console.log('=== Complete Enhanced Workflow ===');
  
  // 1. Create authenticated system
  const { system, keyPair, authenticatedUser } = 
    await createAuthenticatedKyberSystem('alice', 'MlKem768', 3600000); // 1 hour session
  
  console.log('✅ User authenticated:', authenticatedUser.userId);
  
  // 2. Store keys
  const keyId = kyberStorage.storeKeyPair(keyPair, 'MlKem768');
  console.log('✅ Keys stored:', keyId);
  
  // 3. Encapsulate with validation
  const encaps = await system.phase2_Encapsulation(
    system.uint8ArrayToBase64(keyPair.publicKey)
  );
  console.log('✅ Public key validated and secret encapsulated');
  
  // 4. Encrypt with AES-256-GCM
  const message = "Secure message with all enhancements!";
  const encrypted = await system.phase4_SecureCommunication(message, encaps.sharedSecret);
  console.log('✅ Message encrypted with AES-256-GCM');
  
  // 5. Check session
  console.log('✅ Session valid for', system.getSessionTimeRemaining(), 'ms');
  
  // 6. Auto-rekey if needed
  const rekeyResult = await system.autoRekey('alice');
  console.log('✅ Auto-rekey checked:', rekeyResult.rekeyed ? 'Rekeyed' : 'Not needed');
  
  return {
    authenticatedUser,
    keyId,
    encryptedMessage: encrypted.data,
    encryptionMethod: encrypted.method,
    sessionValid: !system.isSessionExpired(),
    wasRekeyed: rekeyResult.rekeyed
  };
}

// Example usage in your application:
export const exampleUsage = async () => {
  try {
    // Basic key exchange
    await basicKeyExchange();
    
    // Authenticated exchange
    await authenticatedKeyExchange();
    
    // Session management
    await sessionManagement();
    
    // Secure communication
    await secureCommunication();
    
    // Storage integration
    await storageIntegration();
    
    // Complete workflow
    await completeWorkflow();
    
    console.log('🎉 All examples completed successfully!');
  } catch (error) {
    console.error('❌ Example failed:', error);
  }
};
