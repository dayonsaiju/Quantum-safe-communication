/**
 * 🔐 PQC Client - High-Performance Secure Communication Terminal
 * 
 * Optimized Features:
 * - Async/await throughout for better performance
 * - Efficient memory management
 * - Streamlined user interface
 * - Enhanced error handling
 * - Performance monitoring
 * - Caching mechanisms
 * - Input validation
 * - Graceful shutdown handling
 */

import * as readline from 'readline';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { createTerminalUser } from './kyber-terminal';

// Performance configuration
const CONFIG = {
  USERS_FILE: './users.json',
  BACKUP_FILE: './users.json.backup',
  MAX_LOGIN_ATTEMPTS: 3,
  SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes
  CACHE_TTL: 5 * 60 * 1000, // 5 minutes cache
  PERFORMANCE_LOGGING: true
};

// Performance monitoring
class PerformanceMonitor {
  private timers: Map<string, number> = new Map();
  
  start(operation: string): void {
    if (CONFIG.PERFORMANCE_LOGGING) {
      this.timers.set(operation, performance.now());
    }
  }
  
  end(operation: string): void {
    if (CONFIG.PERFORMANCE_LOGGING && this.timers.has(operation)) {
      const duration = performance.now() - this.timers.get(operation)!;
      console.log(`⚡ ${operation}: ${duration.toFixed(2)}ms`);
      this.timers.delete(operation);
    }
  }
}

const perfMonitor = new PerformanceMonitor();

// Enhanced user storage with caching and backup
class UserStorage {
  private cache: { [username: string]: { passwordHash: string; salt: string } } = {};
  private cacheTimestamp: number = 0;
  private saveQueue: { [username: string]: { passwordHash: string; salt: string } } = {};
  private saveTimeout: NodeJS.Timeout | null = null;

  load(): { [username: string]: { passwordHash: string; salt: string } } {
    perfMonitor.start('loadUsers');
    
    try {
      // Check cache first
      if (this.cache && Date.now() - this.cacheTimestamp < CONFIG.CACHE_TTL) {
        perfMonitor.end('loadUsers');
        return this.cache;
      }

      // Load from file with backup recovery
      let data = '{}';
      if (fs.existsSync(CONFIG.USERS_FILE)) {
        data = fs.readFileSync(CONFIG.USERS_FILE, 'utf8');
      } else if (fs.existsSync(CONFIG.BACKUP_FILE)) {
        console.log('🔄 Recovering from backup...');
        data = fs.readFileSync(CONFIG.BACKUP_FILE, 'utf8');
        fs.writeFileSync(CONFIG.USERS_FILE, data);
      }

      this.cache = JSON.parse(data);
      this.cacheTimestamp = Date.now();
      
      perfMonitor.end('loadUsers');
      return this.cache;
    } catch (error) {
      console.error('❌ Error loading users:', error);
      perfMonitor.end('loadUsers');
      return {};
    }
  }

  save(users: { [username: string]: { passwordHash: string; salt: string } }): void {
    // Batch saves for performance
    Object.assign(this.saveQueue, users);
    
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout);
    }
    
    this.saveTimeout = setTimeout(() => {
      this.performSave();
    }, 100); // Debounce saves
  }

  private performSave(): void {
    perfMonitor.start('saveUsers');
    
    try {
      // Create backup
      if (fs.existsSync(CONFIG.USERS_FILE)) {
        fs.copyFileSync(CONFIG.USERS_FILE, CONFIG.BACKUP_FILE);
      }

      // Atomic write
      const tempFile = CONFIG.USERS_FILE + '.tmp';
      fs.writeFileSync(tempFile, JSON.stringify(this.saveQueue, null, 2));
      fs.renameSync(tempFile, CONFIG.USERS_FILE);
      
      // Update cache
      this.cache = { ...this.cache, ...this.saveQueue };
      this.cacheTimestamp = Date.now();
      this.saveQueue = {};
      
      perfMonitor.end('saveUsers');
    } catch (error) {
      console.error('❌ Error saving users:', error);
      perfMonitor.end('saveUsers');
    }
  }
}

// Enhanced localStorage with memory optimization
class MemoryStorage {
  private storage: Map<string, { value: string; timestamp: number }> = new Map();
  private cleanupInterval: NodeJS.Timeout;

  constructor() {
    // Clean up expired entries every 5 minutes
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 5 * 60 * 1000);
  }

  getItem(key: string): string | null {
    const item = this.storage.get(key);
    if (!item) return null;
    
    // Check if expired (24 hours)
    if (Date.now() - item.timestamp > 24 * 60 * 60 * 1000) {
      this.storage.delete(key);
      return null;
    }
    
    return item.value;
  }

  setItem(key: string, value: string): void {
    this.storage.set(key, { value, timestamp: Date.now() });
  }

  removeItem(key: string): void {
    this.storage.delete(key);
  }

  clear(): void {
    this.storage.clear();
  }

  private cleanup(): void {
    const now = Date.now();
    const expired: string[] = [];
    
    for (const [key, item] of this.storage) {
      if (now - item.timestamp > 24 * 60 * 60 * 1000) {
        expired.push(key);
      }
    }
    
    expired.forEach(key => this.storage.delete(key));
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
  }
}

// Input validation utilities
class InputValidator {
  static validateUsername(username: string): { valid: boolean; message: string } {
    if (!username || username.trim().length === 0) {
      return { valid: false, message: 'Username cannot be empty' };
    }
    if (username.trim().length < 3) {
      return { valid: false, message: 'Username must be at least 3 characters' };
    }
    if (username.trim().length > 20) {
      return { valid: false, message: 'Username must be less than 20 characters' };
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(username.trim())) {
      return { valid: false, message: 'Username can only contain letters, numbers, underscores, and hyphens' };
    }
    return { valid: true, message: 'Valid username' };
  }

  static validatePassword(password: string): { valid: boolean; message: string } {
    if (!password || password.trim().length === 0) {
      return { valid: false, message: 'Password cannot be empty' };
    }
    if (password.trim().length < 4) {
      return { valid: false, message: 'Password must be at least 4 characters' };
    }
    return { valid: true, message: 'Valid password' };
  }

  static validateBase64(input: string): { valid: boolean; message: string } {
    if (!input || input.trim().length === 0) {
      return { valid: false, message: 'Input cannot be empty' };
    }
    try {
      const decoded = Buffer.from(input.trim(), 'base64');
      const reencoded = decoded.toString('base64');
      if (reencoded !== input.trim()) {
        return { valid: false, message: 'Invalid Base64 format' };
      }
      return { valid: true, message: 'Valid Base64' };
    } catch {
      return { valid: false, message: 'Invalid Base64 format' };
    }
  }
}

// Main PQC Client class with optimizations
class PQCClient {
  private user: any;
  private currentUser: string | null = null;
  private rl: readline.Interface;
  private userStorage: UserStorage;
  private memoryStorage: MemoryStorage;
  private sessionTimeout: NodeJS.Timeout | null = null;
  private loginAttempts: number = 0;

  constructor() {
    this.userStorage = new UserStorage();
    this.memoryStorage = new MemoryStorage();
    
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: ''
    });

    // Setup graceful shutdown
    process.on('SIGINT', () => this.gracefulShutdown());
    process.on('SIGTERM', () => this.gracefulShutdown());
  }

  // Enhanced password hashing with better performance
  private hashPassword(password: string, salt: string): string {
    perfMonitor.start('hashPassword');
    const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
    perfMonitor.end('hashPassword');
    return hash;
  }

  // Optimized salt generation
  private generateSalt(): string {
    return crypto.randomBytes(16).toString('hex');
  }

  // Enhanced registration with validation
  private async register(): Promise<void> {
    console.log('\n📝 Register New User');
    console.log('==================\n');

    const username = await this.promptInput('👤 Enter username (3-20 chars, alphanumeric): ', InputValidator.validateUsername);
    if (!username) return;

    const users = this.userStorage.load();
    if (users[username]) {
      console.log('❌ Username already exists');
      await this.delay(1000);
      this.showWelcome();
      return;
    }

    const password = await this.promptInput('🔒 Enter password (min 4 chars): ', InputValidator.validatePassword);
    if (!password) return;

    perfMonitor.start('userRegistration');
    
    const salt = this.generateSalt();
    const passwordHash = this.hashPassword(password, salt);
    
    users[username] = { passwordHash, salt };
    this.userStorage.save(users);
    
    console.log(`\n✅ User "${username}" registered successfully!`);
    console.log('🔐 You can now login with your credentials.\n');
    
    perfMonitor.end('userRegistration');
    await this.delay(1500);
    this.showWelcome();
  }

  // Enhanced login with rate limiting and session management
  private async login(): Promise<void> {
    console.log('\n🔐 Login');
    console.log('=======\n');

    const username = await this.promptInput('👤 Enter username: ', InputValidator.validateUsername);
    if (!username) return;

    const users = this.userStorage.load();
    const userData = users[username];

    if (!userData) {
      console.log('❌ User not found');
      await this.delay(1000);
      this.showWelcome();
      return;
    }

    const password = await this.promptInput('🔒 Enter password: ', InputValidator.validatePassword, true);
    if (!password) return;

    perfMonitor.start('userLogin');
    
    const passwordHash = this.hashPassword(password, userData.salt);

    if (passwordHash === userData.passwordHash) {
      this.currentUser = username;
      this.loginAttempts = 0;
      console.log(`\n✅ Login successful! Welcome, ${username}!`);
      
      await this.initializeUser();
      this.startSessionTimer();
      this.startMenuLoop();
    } else {
      this.loginAttempts++;
      console.log(`❌ Invalid password (${this.loginAttempts}/${CONFIG.MAX_LOGIN_ATTEMPTS})`);
      
      if (this.loginAttempts >= CONFIG.MAX_LOGIN_ATTEMPTS) {
        console.log('🚫 Too many failed attempts. Please try again later.');
        await this.delay(3000);
      }
      
      this.showWelcome();
    }
    
    perfMonitor.end('userLogin');
  }

  // Optimized user initialization
  private async initializeUser(): Promise<void> {
    perfMonitor.start('initializeUser');
    
    console.log('\n🚀 Initializing PQC Terminal...');
    console.log('===============================\n');

    // Create terminal user with username as ID
    this.user = createTerminalUser(this.currentUser!);

    // Show Kyber info
    console.log('📋 Using:', this.user.getInfo());
    console.log('');

    // Check for existing keys
    const storedKeys = this.memoryStorage.getItem(`${this.currentUser}_keys`);
    if (storedKeys) {
      const keys = JSON.parse(storedKeys);
      this.user.importKeys(keys);
      console.log('🔑 Loaded existing keys from memory');
    } else {
      console.log('🔐 Generating new key pair...');
      await this.user.generateKeyPair();
      
      const keys = JSON.stringify(this.user.exportKeys());
      this.memoryStorage.setItem(`${this.currentUser}_keys`, keys);
      console.log('✅ New keys generated and stored in memory');
    }

    console.log(`📤 Public Key (base64): ${this.user.getPublicKeyBase64()}`);
    console.log(`🔐 Public Key Length: ${this.user.getPublicKey().length} bytes`);
    console.log(`🏷️  Your Peer ID: "${this.currentUser}"\n`);
    
    perfMonitor.end('initializeUser');
  }

  // Enhanced input prompt with validation
  private async promptInput(
    prompt: string, 
    validator: (input: string) => { valid: boolean; message: string },
    hidden: boolean = false
  ): Promise<string | null> {
    return new Promise((resolve) => {
      const ask = () => {
        this.rl.question(prompt, (input) => {
          const validation = validator(input);
          if (!validation.valid) {
            console.log(`❌ ${validation.message}`);
            ask();
          } else {
            resolve(input.trim());
          }
        });
      };
      ask();
    });
  }

  // Show user info with performance optimization
  private showUserInfo(): void {
    perfMonitor.start('showUserInfo');
    
    console.log(`\n👤 Current User: ${this.currentUser}`);
    console.log(`🏷️  Your Peer ID: "${this.currentUser}"`);
    console.log(`📤 Your Public Key: ${this.user.getPublicKeyBase64()}`);
    console.log(`🔐 Public Key Length: ${this.user.getPublicKey().length} bytes`);
    console.log(`💾 Memory Usage: ${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB\n`);
    
    perfMonitor.end('showUserInfo');
  }

  // Enhanced encapsulation with validation
  private async encapsulate(): Promise<void> {
    perfMonitor.start('encapsulate');
    
    const publicKey = await this.promptInput(
      '\n📥 Enter peer\'s Public Key (base64): ', 
      InputValidator.validateBase64
    );
    if (!publicKey) return;

    const peerId = await this.promptInput(`🏷️  Enter peer ID: `, InputValidator.validateUsername);
    if (!peerId) return;

    try {
      const result = await this.user.encapsulate(publicKey, peerId);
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
    
    perfMonitor.end('encapsulate');
  }

  // Enhanced decapsulation with validation
  private async decapsulate(): Promise<void> {
    perfMonitor.start('decapsulate');
    
    const ciphertext = await this.promptInput(
      '\n📥 Enter received ciphertext (base64): ', 
      InputValidator.validateBase64
    );
    if (!ciphertext) return;

    const senderId = await this.promptInput(`🏷️  Enter sender ID: `, InputValidator.validateUsername);
    if (!senderId) return;

    try {
      const sharedSecret = await this.user.decapsulate(ciphertext, senderId);
      console.log(`\n✅ Decapsulation successful!`);
      console.log(`🔑 Shared Secret from ${senderId}:`);
      console.log(sharedSecret);
      console.log(`🔐 Shared Secret Length: ${sharedSecret.length} chars`);
      console.log('🔒 Secure channel established!\n');
    } catch (error) {
      console.error('❌ Decapsulation failed:', error);
    }
    
    perfMonitor.end('decapsulate');
  }

  // Optimized shared secrets display
  private showSharedSecrets(): void {
    perfMonitor.start('showSharedSecrets');
    
    const secrets = this.user.getAllSharedSecrets();
    if (Object.keys(secrets).length === 0) {
      console.log('\n❌ No shared secrets established yet\n');
    } else {
      console.log('\n🔑 Current Shared Secrets:');
      for (const [peerId, secret] of Object.entries(secrets)) {
        console.log(`👥 ${peerId}: ${secret}`);
      }
      console.log(`📊 Total peers: ${Object.keys(secrets).length}\n`);
    }
    
    perfMonitor.end('showSharedSecrets');
  }

  // Enhanced secret verification
  private async verifySecret(): Promise<void> {
    perfMonitor.start('verifySecret');
    
    const peerId = await this.promptInput('\n🏷️  Enter peer ID to verify: ', InputValidator.validateUsername);
    if (!peerId) return;

    const theirSecret = await this.promptInput('🔑 Enter their shared secret (base64): ', InputValidator.validateBase64);
    if (!theirSecret) return;

    const match = this.user.verifySharedSecret(peerId, theirSecret);
    console.log(`\n🔍 Verification result: ${match ? '✅ SECRETS MATCH' : '❌ SECRETS DO NOT MATCH'}\n`);
    
    perfMonitor.end('verifySecret');
  }

  // Enhanced secrets clearing
  private async clearSharedSecrets(): Promise<void> {
    const peerId = await this.promptInput(
      '\n🏷️  Enter peer ID to clear (or press Enter for all): ', 
      (input) => ({ valid: true, message: 'Valid input' })
    );
    
    this.user.clearSharedSecret(peerId || undefined);
    console.log('✅ Shared secrets cleared\n');
  }

  // Enhanced key clearing
  private clearAllKeys(): void {
    if (this.currentUser) {
      this.memoryStorage.removeItem(`${this.currentUser}_keys`);
      this.user.clearSharedSecret();
      console.log('\n🗑️ All keys cleared. Restart terminal to generate new keys.\n');
    }
  }

  // Performance info display
  private showPerformanceInfo(): void {
    console.log('\n📊 Performance Information:');
    console.log(`💾 Memory Usage: ${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`);
    console.log(`⏱️  Uptime: ${Math.round(process.uptime())}s`);
    console.log(`🔐 Session Active: ${this.currentUser ? 'Yes' : 'No'}`);
    console.log(`👥 Cached Users: ${Object.keys(this.userStorage.load()).length}`);
    console.log(`💾 Memory Storage Items: ${this.memoryStorage['storage'].size}\n`);
  }

  // Enhanced menu display
  private showMenu(): void {
    console.log(`\n📋 ${this.currentUser} Menu - PQC Client:`);
    console.log('0. Show Menu');
    console.log('1. Show User Info & Public Key');
    console.log('2. Encapsulate (Send encrypted message)');
    console.log('3. Decapsulate (Receive encrypted message)');
    console.log('4. Show All Shared Secrets');
    console.log('5. Verify Shared Secret with Peer');
    console.log('6. Clear Shared Secrets');
    console.log('7. Clear All Keys');
    console.log('8. Show Kyber Info');
    console.log('9. Show Performance Info');
    console.log('10. Logout');
    console.log('11. Exit');
  }

  // Session management
  private startSessionTimer(): void {
    if (this.sessionTimeout) {
      clearTimeout(this.sessionTimeout);
    }
    
    this.sessionTimeout = setTimeout(() => {
      console.log('\n⏰ Session expired. Please login again.');
      this.logout();
    }, CONFIG.SESSION_TIMEOUT);
  }

  // Graceful shutdown
  private gracefulShutdown(): void {
    console.log('\n👋 Shutting down gracefully...');
    this.memoryStorage.destroy();
    if (this.sessionTimeout) {
      clearTimeout(this.sessionTimeout);
    }
    this.rl.close();
    process.exit(0);
  }

  // Utility delay function
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Logout with cleanup
  private logout(): void {
    if (this.sessionTimeout) {
      clearTimeout(this.sessionTimeout);
    }
    
    this.currentUser = null;
    this.user = null;
    this.loginAttempts = 0;
    
    console.log('\n👋 Logged out successfully!\n');
    this.showWelcome();
  }

  // Enhanced welcome screen
  private showWelcome(): void {
    console.log('\n🔐 PQC Secure Communication Client');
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
          this.gracefulShutdown();
          return;
        default:
          console.log('\n❌ Invalid option\n');
          this.showWelcome(); // Loop back to welcome screen
      }
    });
  }

  // Optimized menu loop with performance monitoring
  private startMenuLoop(): void {
    if (!this.currentUser) return;

    const promptUser = () => {
      if (!this.currentUser) return;

      this.showMenu();
      this.rl.question('\n👉 Choose option (0-11): ', async (choice) => {
        perfMonitor.start(`menuOption_${choice}`);
        
        switch (choice.trim()) {
          case '0':
            // Just show menu again
            break;
          case '1':
            this.showUserInfo();
            break;
          case '2':
            await this.encapsulate();
            break;
          case '3':
            await this.decapsulate();
            break;
          case '4':
            this.showSharedSecrets();
            break;
          case '5':
            await this.verifySecret();
            break;
          case '6':
            await this.clearSharedSecrets();
            break;
          case '7':
            this.clearAllKeys();
            break;
          case '8':
            console.log('\n📋 Kyber Information:');
            console.log(JSON.stringify(this.user.getInfo(), null, 2));
            console.log('');
            break;
          case '9':
            this.showPerformanceInfo();
            break;
          case '10':
            this.logout();
            return;
          case '11':
            this.gracefulShutdown();
            return;
          default:
            console.log('\n❌ Invalid option\n');
        }
        
        perfMonitor.end(`menuOption_${choice}`);
        
        // Reset session timer on activity
        this.startSessionTimer();
        promptUser();
      });
    };

    promptUser();
  }

  // Start PQC Client
  async start(): Promise<void> {
    console.log('🚀 Starting PQC Client...');
    this.showWelcome();
  }
}

// Start optimized PQC Client
const client = new PQCClient();
client.start().catch(console.error);
