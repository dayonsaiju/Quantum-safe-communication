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
- `bob.ts` - Bob terminal (Sender)

## 🔐 CRYSTALS-Kyber vs ECDH Comparison

| Feature | CRYSTALS-Kyber | ECDH |
|---------|------------------|-------|
| **Mathematical Basis** | 🏗️ Module-LWE over lattices | 🔵 Elliptic curves |
| **Quantum Security** | 🛡️ Post-Quantum resistant | ❌ Quantum vulnerable |
| **Public Key Size** | 1184 bytes | 32-64 bytes |
| **Ciphertext Size** | 1088 bytes | 32-64 bytes |
| **NIST Standard** | ✅ PQC Standard | ✅ Classical standard |
| **Security Level** | NIST Level 3 | NIST Level 1-5 |

## � Setup

```bash
# Install dependencies
npm install
```

## 🔄 Usage

### **Terminal 1 - Alice (Receiver)**
```bash
npm run alice
```

### **Terminal 2 - Bob (Sender)**  
```bash
npm run bob
```

## 📋 Communication Flow

1. **Alice starts** → Generates lattice-based keys → Shows public key
2. **Bob starts** → Gets Alice's lattice public key → Encapsulates → Gets ciphertext
3. **Bob sends ciphertext** to Alice (copy-paste)
4. **Alice decapsulates** → Both have same shared secret

## ✅ Verification

Both terminals should show the **same shared secret** after successful key exchange!

```
Alice: 🔑 Shared Secret (base64): aUmXM6OBMLcDKNhSvG8sM/vog1QgmoY1QKMSl4VwldE=
Bob:   🔑 Shared Secret (base64): aUmXM6OBMLcDKNhSvG8sM/vog1QgmoY1QKMSl4VwldE=
```

🎯 **If secrets match → Lattice-based secure channel established!**

## 🔧 Lattice-Based Implementation

Both terminals use `kyber-shared.ts` which provides:
- `KyberKEM` class with **lattice-based** encapsulation/decapsulation
- **Module-LWE** cryptography (NOT ECDH)
- Post-quantum secure operations
- Detailed logging showing lattice vs ECDH differences
