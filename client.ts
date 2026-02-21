/**
 * 🔐 PQC Client - Secure Communication Terminal
 * 
 * Single client with username/password authentication
 * Username automatically used as Peer ID
 */

import * as readline from 'readline';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { createTerminalUser } from './kyber-shared';

// User data storage file
const USERS_FILE = './users.json';

// Load existing users from file or create empty database
function loadUsers(): { [username: string]: { passwordHash: string; salt: string } } {
  try {
    if (fs.existsSync(USERS_FILE)) {
      const data = fs.readFileSync(USERS_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.log('📝 Creating new user database...');
  }
  return {};
}

// Save users to file
function saveUsers(users: { [username: string]: { passwordHash: string; salt: string } }): void {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  } catch (error) {
    console.error('❌ Error saving user data:', error);
  }
}

// Load users from persistent storage
let usersDB = loadUsers();

// Mock localStorage for Node.js
const storage: { [key: string]: string } = {};

const localStorage = {
  getItem: (key: string) => storage[key] || null,
  setItem: (key: string, value: string) => { storage[key] = value; },
  removeItem: (key: string) => { delete storage[key]; },
  clear: () => { Object.keys(storage).forEach(key => delete storage[key]); }
};

class PQCClient {
  private user: any;
  private currentUser: string | null = null;
  private rl: readline.Interface;

  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  // Hash password with salt
  private hashPassword(password: string, salt: string): string {
    return crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  }

  // Generate random salt
  private generateSalt(): string {
    return crypto.randomBytes(16).toString('hex');
  }

  // Register new user
  private register(): Promise<void> {
    console.log('\n📝 Register New User');
    console.log('==================\n');

    return new Promise((resolve) => {
      this.rl.question('👤 Enter username: ', async (username) => {
        if (!username.trim()) {
          console.log('❌ Username cannot be empty');
          this.showWelcome();
          resolve();
          return;
        }

        if (usersDB[username.trim()]) {
          console.log('❌ Username already exists');
          this.showWelcome();
          resolve();
          return;
        }

        this.rl.question('🔒 Enter password: ', (password) => {
          if (!password.trim()) {
            console.log('❌ Password cannot be empty');
            this.showWelcome();
            resolve();
            return;
          }

          const salt = this.generateSalt();
          const passwordHash = this.hashPassword(password, salt);
          
          usersDB[username.trim()] = { passwordHash, salt };
          saveUsers(usersDB); // Save to persistent storage
          console.log(`\n✅ User "${username.trim()}" registered successfully!`);
          console.log('🔐 You can now login with your credentials.\n');
          
          this.showWelcome();
          resolve();
        });
      });
    });
  }

  // Login existing user
  private login(): Promise<void> {
    console.log('\n🔐 Login');
    console.log('=======\n');

    return new Promise((resolve) => {
      this.rl.question('👤 Enter username: ', async (username) => {
        if (!username.trim()) {
          console.log('❌ Username cannot be empty');
          this.showWelcome();
          resolve();
          return;
        }

        const trimmedUsername = username.trim();
        const userData = usersDB[trimmedUsername];

        if (!userData) {
          console.log('❌ User not found');
          this.showWelcome();
          resolve();
          return;
        }

        this.rl.question('🔒 Enter password: ', async (password) => {
          if (!password.trim()) {
            console.log('❌ Password cannot be empty');
            this.showWelcome();
            resolve();
            return;
          }

          const passwordHash = this.hashPassword(password, userData.salt);

          if (passwordHash === userData.passwordHash) {
            this.currentUser = trimmedUsername;
            console.log(`\n✅ Login successful! Welcome, ${trimmedUsername}!`);
            await this.initializeUser();
            this.startMenuLoop();
          } else {
            console.log('❌ Invalid password');
            this.showWelcome();
            resolve();
          }
        });
      });
    });
  }

  // Initialize user terminal
  private async initializeUser(): Promise<void> {
    if (!this.currentUser) return;

    console.log('\n🚀 Initializing PQC Terminal...');
    console.log('===============================\n');

    // Create terminal user with username as ID
    this.user = createTerminalUser(this.currentUser);

    // Show Kyber info
    console.log('📋 Using:', this.user.getInfo());
    console.log('');

    // Check for existing keys
    const storedKeys = localStorage.getItem(`${this.currentUser}_keys`);
    if (storedKeys) {
      const keys = JSON.parse(storedKeys);
      this.user.importKeys(keys);
      console.log('🔑 Loaded existing keys');
    } else {
      console.log('🔐 Generating new key pair...');
      await this.user.generateKeyPair();
      
      localStorage.setItem(`${this.currentUser}_keys`, JSON.stringify(this.user.exportKeys()));
      console.log('✅ New keys generated and stored');
    }

    console.log(`📤 Public Key (base64): ${this.user.getPublicKeyBase64()}`);
    console.log(`🔐 Public Key Length: ${this.user.getPublicKey().length} bytes`);
    console.log(`🏷️  Your Peer ID: "${this.currentUser}"\n`);
  }

  // Show user info
  private showUserInfo(): void {
    console.log(`\n👤 Current User: ${this.currentUser}`);
    console.log(`🏷️  Your Peer ID: "${this.currentUser}"`);
    console.log(`📤 Your Public Key: ${this.user.getPublicKeyBase64()}`);
    console.log(`🔐 Public Key Length: ${this.user.getPublicKey().length} bytes\n`);
  }

  // Encapsulate (Send encrypted message)
  private async encapsulate(): Promise<void> {
    this.rl.question('\n📥 Enter peer\'s Public Key (base64): ', async (publicKey) => {
      this.rl.question(`🏷️  Enter peer ID (e.g., Alice): `, async (peerId) => {
        try {
          const result = await this.user.encapsulate(publicKey.trim(), peerId.trim());
          console.log(`\n✅ Encapsulation successful!`);
          console.log(`📦 Ciphertext to send to ${peerId}:`);
          console.log(result.ciphertext);
          console.log(`📦 Ciphertext Length: ${result.ciphertext.length} chars`);
          console.log(`🔑 Your Shared Secret with ${peerId}:`);
          console.log(result.sharedSecret);
          console.log(`🔐 Shared Secret Length: ${result.sharedSecret.length} chars`);
          console.log(`\n💡 Send ciphertext to ${peerId} for decapsulation\n`);
        } catch (error) {
          console.error('❌ Encapsulation failed:', error);
        }
      });
    });
  }

  // Decapsulate (Receive encrypted message)
  private async decapsulate(): Promise<void> {
    this.rl.question('\n📥 Enter received ciphertext (base64): ', async (ciphertext) => {
      this.rl.question(`🏷️  Enter sender ID (e.g., Bob): `, async (senderId) => {
        try {
          const sharedSecret = await this.user.decapsulate(ciphertext.trim(), senderId.trim());
          console.log(`\n✅ Decapsulation successful!`);
          console.log(`🔑 Shared Secret from ${senderId}:`);
          console.log(sharedSecret);
          console.log(`🔐 Shared Secret Length: ${sharedSecret.length} chars`);
          console.log('🔒 Secure channel established!\n');
        } catch (error) {
          console.error('❌ Decapsulation failed:', error);
        }
      });
    });
  }

  // Show all shared secrets
  private showSharedSecrets(): void {
    const secrets = this.user.getAllSharedSecrets();
    if (Object.keys(secrets).length === 0) {
      console.log('\n❌ No shared secrets established yet\n');
    } else {
      console.log('\n🔑 Current Shared Secrets:');
      for (const peerId in secrets) {
        console.log(`👥 ${peerId}: ${secrets[peerId]}`);
      }
      console.log('');
    }
  }

  // Verify shared secret with peer
  private verifySecret(): void {
    this.rl.question('\n🏷️  Enter peer ID to verify: ', (peerId) => {
      this.rl.question('🔑 Enter their shared secret (base64): ', (theirSecret) => {
        const match = this.user.verifySharedSecret(peerId.trim(), theirSecret.trim());
        console.log(`\n🔍 Verification result: ${match ? '✅ SECRETS MATCH' : '❌ SECRETS DO NOT MATCH'}\n`);
      });
    });
  }

  // Clear shared secrets
  private clearSharedSecrets(): void {
    this.rl.question('\n🏷️  Enter peer ID to clear (or press Enter for all): ', (peerId) => {
      this.user.clearSharedSecret(peerId.trim() || undefined);
      console.log('✅ Shared secrets cleared\n');
    });
  }

  // Clear all keys
  private clearAllKeys(): void {
    if (this.currentUser) {
      localStorage.removeItem(`${this.currentUser}_keys`);
      this.user.clearSharedSecret();
      console.log('\n🗑️ All keys cleared. Restart terminal to generate new keys.\n');
    }
  }

  // Show Kyber info
  private showKyberInfo(): void {
    console.log('\n📋 Kyber Information:');
    console.log(JSON.stringify(this.user.getInfo(), null, 2));
    console.log('');
  }

  // Logout
  private logout(): void {
    this.currentUser = null;
    this.user = null;
    console.log('\n👋 Logged out successfully!\n');
    this.showWelcome();
  }

  // Show menu
  private showMenu(): void {
    console.log(`📋 ${this.currentUser} Menu - PQC Client:`);
    console.log('0. Show Menu');
    console.log('1. Show User Info & Public Key');
    console.log('2. Encapsulate (Send encrypted message)');
    console.log('3. Decapsulate (Receive encrypted message)');
    console.log('4. Show All Shared Secrets');
    console.log('5. Verify Shared Secret with Peer');
    console.log('6. Clear Shared Secrets');
    console.log('7. Clear All Keys');
    console.log('8. Show Kyber Info');
    console.log('9. Logout');
    console.log('10. Exit');
  }

  // Show welcome screen
  private showWelcome(): void {
    console.log('🔐 PQC Secure Communication Client');
    console.log('=================================\n');
    console.log('📋 Options:');
    console.log('1. Login');
    console.log('2. Register');
    console.log('3. Exit\n');

    this.rl.question('👉 Choose option (1-3): ', async (choice) => {
      switch (choice.trim()) {
        case '1':
          await this.login();
          break;
        case '2':
          await this.register();
          break;
        case '3':
          console.log('\n👋 Goodbye!');
          this.rl.close();
          process.exit(0);
          break;
        default:
          console.log('\n❌ Invalid option\n');
          this.showWelcome();
      }
    });
  }

  // Start menu loop for logged-in users
  private startMenuLoop(): void {
    if (!this.currentUser) return;

    const promptUser = () => {
      if (!this.currentUser) return;

      this.showMenu();
      this.rl.question('\n👉 Choose option (0-10): ', async (choice) => {
        switch (choice.trim()) {
          case '0':
            // Just show menu again
            break;
          case '1':
            this.showUserInfo();
            break;
          case '2':
            await this.encapsulate();
            promptUser();
            break;
          case '3':
            await this.decapsulate();
            promptUser();
            break;
          case '4':
            this.showSharedSecrets();
            promptUser();
            break;
          case '5':
            this.verifySecret();
            promptUser();
            break;
          case '6':
            this.clearSharedSecrets();
            promptUser();
            break;
          case '7':
            this.clearAllKeys();
            break;
          case '8':
            this.showKyberInfo();
            break;
          case '9':
            this.logout();
            return;
          case '10':
            console.log('\n👋 PQC Client shutting down...');
            this.rl.close();
            process.exit(0);
            return;
          default:
            console.log('\n❌ Invalid option\n');
        }
        promptUser();
      });
    };

    promptUser();
  }

  // Start PQC Client
  async start(): Promise<void> {
    this.showWelcome();
  }
}

// Start PQC Client
const client = new PQCClient();
client.start().catch(console.error);
