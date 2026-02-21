# 🚀 Two-Terminal PQC Communication

## ⚠️ IMPORTANT: LATTICE-BASED CRYPTOGRAPHY
**This is NOT ECDH!** This implementation uses:
- 🏗️ **CRYSTALS-Kyber** (Module-LWE lattice-based cryptography)
- 🛡️ **Post-Quantum Secure** (NIST Security Level 3)
- 📊 **Pure JavaScript** (not WASM)
- ❌ **No elliptic curves** or discrete logarithms

## 📁 Files
- `kyber-shared.ts` - Shared CRYSTALS-Kyber lattice implementation
- `alice.ts` - Alice terminal (Receiver)

### 🛡️ Post-Quantum Security
- **Algorithm**: CRYSTALS-Kyber ML-KEM768
- **Security Level**: NIST Level 3 (Post-Quantum Secure)
- **Mathematical Basis**: Module Learning With Errors (LWE) over lattices
- **Quantum Resistant**: ✅ Yes (vs classical ECDH)

### 🔐 Authentication System
- **User Registration**: Secure password hashing with PBKDF2
- **Persistent Storage**: File-based user database with backup recovery
- **Session Management**: 30-minute timeout with activity reset
- **Rate Limiting**: Maximum 3 login attempts

### 📊 Performance Optimizations
- **Memory Management**: Efficient caching with TTL
- **Atomic Operations**: Safe file operations with backup
- **Performance Monitoring**: Real-time operation timing
- **Input Validation**: Comprehensive validation with feedback

### 🔄 Continuous Operation
- **Menu Loop**: Runs continuously until explicit exit
- **Graceful Shutdown**: Clean resource management
- **Error Recovery**: Automatic backup restoration
- **Session Persistence**: Keys stored in memory

## 📋 Installation

```bash
# Clone the repository
git clone https://github.com/dayonsaiju/Crystals-Kyber-KEM.git
cd Crystals-Kyber-KEM

# Install dependencies
npm install

# Start the application
npm start
```

## 🎮 Usage

### Initial Setup
1. **Register a new user** or **Login** with existing credentials
2. **Username** becomes your **Peer ID** automatically
3. **Keys** are generated and stored in memory

### Main Menu Options
```
📋 [username] Menu - PQC Client:
0. Show Menu
1. Show User Info & Public Key
2. Encapsulate (Send encrypted message)
3. Decapsulate (Receive encrypted message)
4. Show All Shared Secrets
5. Verify Shared Secret with Peer
6. Clear Shared Secrets
7. Clear All Keys
8. Show Kyber Info
9. Show Performance Info
10. Logout
11. Exit
```

### � Secure Communication Workflow

#### **Alice (Sender)**:
1. Get **Bob's Public Key** (1184 bytes, Base64)
2. Choose **Option 2** (Encapsulate)
3. Enter Bob's **Public Key** and **Peer ID**
4. Send the generated **Ciphertext** (1088 bytes) to Bob
5. **Shared Secret** is automatically stored

#### **Bob (Receiver)**:
1. Receive **Ciphertext** from Alice
2. Choose **Option 3** (Decapsulate)
3. Enter **Ciphertext** and **Alice's Peer ID**
4. **Shared Secret** is automatically generated and stored

#### **Verification**:
1. Both parties can verify secrets using **Option 5**
2. Compare shared secrets to ensure secure channel

## 🔑 Key Specifications

| Parameter | CRYSTALS-Kyber | ECDH (Comparison) |
|------------|------------------|-------------------|
| Public Key | 1184 bytes | 32-64 bytes |
| Ciphertext | 1088 bytes | 32-64 bytes |
| Shared Secret | 32 bytes | 32 bytes |
| Security | Post-Quantum | Classical |
| NIST Level | 3 | N/A |

## 📁 File Structure

```
Crystals-Kyber-KEM/
├── client.ts              # Main PQC client application
├── kyber-shared.ts        # Shared cryptographic functions
├── package.json           # Node.js dependencies
├── tsconfig.json          # TypeScript configuration
├── users.json            # User database (auto-generated)
├── users.json.backup     # Backup of user database
└── README.md            # This file
```

## 🛠️ Technical Details

### Dependencies
- `crystals-kyber-js`: Pure JavaScript CRYSTALS-Kyber implementation
- `typescript`: TypeScript compiler
- `ts-node`: TypeScript execution environment

### Security Features
- **PBKDF2**: 10,000 iterations with random salt
- **Base64 Validation**: Ensures proper data format
- **Input Sanitization**: Prevents injection attacks
- **Memory Cleanup**: Automatic expired data removal

### Performance Features
- **Caching**: 5-minute TTL for user data
- **Batch Operations**: Debounced file writes
- **Atomic Writes**: Prevents data corruption
- **Monitoring**: Real-time performance metrics

## 🔧 Configuration

Performance settings can be adjusted in `client.ts`:

```typescript
const CONFIG = {
  USERS_FILE: './users.json',
  BACKUP_FILE: './users.json.backup',
  MAX_LOGIN_ATTEMPTS: 3,
  SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes
  CACHE_TTL: 5 * 60 * 1000, // 5 minutes cache
  PERFORMANCE_LOGGING: true
};
```

## 🚨 Important Notes

### ⚠️ Security Considerations
- **NOT ECDH**: This uses lattice-based cryptography, not elliptic curves
- **Key Sizes**: Much larger than classical cryptography (by design)
- **Post-Quantum**: Secure against quantum computer attacks
- **Memory Storage**: Keys stored in RAM only (cleared on exit)

### 💾 Data Persistence
- **Users**: Stored in `users.json` with backup
- **Keys**: Stored in memory only (for security)
- **Secrets**: Per-peer shared secrets in memory
- **Session**: 30-minute timeout with activity reset

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is for educational and research purposes. CRYSTALS-Kyber is implemented according to NIST PQC Standardization specifications.

## 🔗 References

- [NIST PQC Standardization](https://csrc.nist.gov/Projects/post-quantum-cryptography)
- [CRYSTALS-Kyber Specification](https://pq-crystals.org/kyber/)
- [Post-Quantum Cryptography](https://en.wikipedia.org/wiki/Post-quantum_cryptography)

---

**🛡️ Secure Communication for the Quantum Era** 🚀
