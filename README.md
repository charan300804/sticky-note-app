# 📝 Sticky Note — Blockchain-Secured Web Application

[![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-yellow?logo=javascript&style=for-the-badge)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)


Sticky Note is a premium, full-stack, decentralized note-taking application (dApp) designed to guarantee the security, privacy, and absolute integrity of personal notes. By leveraging a local Ethereum blockchain network (via Hardhat) alongside a traditional cloud database (MongoDB), Sticky Note creates an immutable, tamper-proof audit trail for every note you write.

---

## 🎨 System Architecture & Data Flow

Sticky Note blends traditional web APIs with Web3 smart contracts to ensure data integrity.

```mermaid
graph TD
    %% Define Nodes
    Client[React Frontend <br> Vite + React Router]
    Backend[Express API <br> Node.js Server]
    DB[(MongoDB Local <br> User & Note Metadata)]
    Hardhat[(Hardhat Local Node <br> Ethereum Emulator)]
    Contract[StickyNote.sol <br> Smart Contract Ledger]

    %% Define Interactions
    Client <-->|HTTPS / JWT Authentication| Backend
    Backend <-->|Mongoose ODM| DB
    Backend <-->|Ethers.js / RPC Protocol| Hardhat
    Hardhat <-->|Ethers.js Signer| Contract
```

### 🔐 Cryptographic Integrity & Tamper Detection Flow
1. **Note Anchoring**: When you create or modify a note, the backend calculates a unique cryptographic fingerprint using:
   $$\text{Hash} = \text{SHA-256}(\text{title} + \text{content} + \text{createdAt})$$
2. **On-Chain Recording**: The backend signs a transaction and sends it to the deployed `StickyNote` smart contract via RPC (`http://127.0.0.1:8545`). The contract stores this hash permanently in mapping storage associated with the Note's MongoDB `ObjectId`.
3. **Double Verification**: When you request a verification check, the backend:
   - Recalculates the current SHA-256 hash using the document values stored in MongoDB.
   - Calls the smart contract's read-only method `getHash(noteId)` to fetch the original hash stored on the blockchain.
   - Compares the two hashes. If they match, the note is flagged as `Verified`. If they differ (indicating MongoDB was manually modified/compromised), the system sounds a `Tampered` warning.

---

## 📁 Repository Structure

```text
sticky-note-app/
├── backend/                       # Node.js/Express Backend API
│   ├── middleware/                # Route authorization guards
│   │   └── authMiddleware.js      # JWT parsing and verification
│   ├── models/                    # Mongoose database schemas
│   │   ├── Note.js                # Note schema (metadata, hashes, sharing keys)
│   │   └── User.js                # User schema (credentials)
│   ├── routes/                    # API endpoints
│   │   ├── auth.js                # User signup, login, and token generation
│   │   └── notes.js               # CRUD notes, shared notes access, blockchain verification
│   ├── utils/                     # Helper utilities
│   │   └── blockchain.js          # Ethers.js integration and blockchain fallbacks
│   ├── .env.example               # Template environment configuration
│   ├── server.js                  # Express application setup and server initialization
│   └── package.json               # Backend dependencies (ethers, express, mongoose)
│
├── blockchain/                    # Ethereum Smart Contract Dev Environment
│   ├── contracts/                 # Solidity contracts
│   │   └── StickyNote.sol         # Solidity smart contract storing note hash mappings
│   ├── scripts/                   # Deployment scripts
│   │   └── deploy.js              # Deploys StickyNote.sol to local Hardhat node
│   ├── hardhat.config.js          # Hardhat configuration file (solidity compiler settings)
│   └── package.json               # Blockchain dependencies (hardhat, ethers)
│
└── frontend/                      # React SPA Frontend
    ├── src/
    │   ├── components/            # UI components (Navbar, NoteModal)
    │   ├── context/               # Global React state providers
    │   │   └── AuthContext.jsx    # Auth state manager (login, logout, token caching)
    │   ├── pages/                 # Full pages (Landing, Dashboard, AuthPage, SharedNoteView)
    │   ├── App.jsx                # Router config and private route wrapping
    │   ├── index.css              # Global styling variables
    │   └── main.jsx               # React DOM entrypoint
    ├── vite.config.js             # Vite build configuration
    └── package.json               # Frontend dependencies (react, axios, react-router-dom)
```

---

## 🔒 Security Features

1. **Session Protection (JWT)**: Secure user sessions authenticated via JSON Web Tokens (JWT) signed with a strong backend key. Tokens are passed in headers (`Authorization: Bearer <token>`).
2. **Credential Safety (bcrypt)**: All user passwords are encrypted using `bcrypt` (10 salt rounds) before database insertion. Passwords are never stored or logged in plaintext.
3. **Endpoint Protection (helmet & CORS)**: Integrated `helmet` to manage HTTP headers, protecting against XSS, clickjacking, and mime-type sniffing. CORS options enable secure browser access.
4. **Brute-Force Shield (Rate Limiter)**: Backend applies request rate limiting to all `/api/` endpoints, allowing a maximum of 100 requests per 15-minute window per IP.
5. **Secure Note Sharing (Double-Lock Gateway)**: 
   - Note views are completely protected. To access a shared note link (`/share/:id`), the user must enter the exact recipient email.
   - If the email is matched, a second gate prompts for a unique, cryptographically generated 8-character uppercase Hex access key.

---

## 🚀 Step-by-Step Installation & Run Guide

To run Sticky Note locally, you need three separate terminals running the **Blockchain Node**, the **Backend API**, and the **Frontend React Server** concurrently.

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **MongoDB Local** running on default port `27017` (or MongoDB Atlas connection URI)

---

### Terminal 1: Run Local Blockchain (Hardhat Node)
Instantiate a local Ethereum test network on your machine containing 20 pre-funded test accounts.

1. Navigate to the `blockchain` directory:
   ```bash
   cd blockchain
   ```
2. Install Hardhat dependencies:
   ```bash
   npm install
   ```
3. Start the node:
   ```bash
   npm run node
   ```
   *Keep this terminal open. Note down the first private key under `Account #0` (e.g., `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`).*

---

### Terminal 2: Deploy Contract & Start Backend API
Deploy the Solidity smart contract and launch the Express web server.

1. Open a **second terminal window** and navigate to `blockchain`:
   ```bash
   cd blockchain
   ```
2. Deploy the smart contract to the active Hardhat network:
   ```bash
   npm run deploy
   ```
3. **Copy the deployed contract address** outputted in your console (e.g., `0x5FbDB2315678afecb367f032d93F642f64180aa3`).
4. Switch to the `backend` directory:
   ```bash
   cd ../backend
   ```
5. Install backend dependencies:
   ```bash
   npm install
   ```
6. Create your `.env` file from the template:
   ```bash
   cp .env.example .env
   ```
7. Configure `backend/.env` file with your settings:
   - Paste the **contract address** under `CONTRACT_ADDRESS`.
   - Paste the **private key** (copied from Account #0 in Terminal 1) under `PRIVATE_KEY`.
   - Generate a secure `JWT_SECRET` using this command:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
   
   Example `backend/.env` contents:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/sticky-notes
   JWT_SECRET=your_32_byte_hex_secret_here
   RPC_URL=http://127.0.0.1:8545
   PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
   CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
   ```
8. Start the Express server:
   ```bash
   npm run start
   ```
   *You should see "✅ Connected to MongoDB Local" and "Ethers.js connected to blockchain contract". Keep this terminal open.*

---

### Terminal 3: Run Frontend React Server
Launch the React web client.

1. Open a **third terminal window** and navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Boot the Vite development server:
   ```bash
   npm run dev
   ```
4. Access the web client by opening your browser to **`http://localhost:5173`**.

---

## 🛠️ Troubleshooting Guide

### 1. Blockchain Transaction Error: `CALL_EXCEPTION`
- **Root Cause**: The backend is querying a contract address that is no longer valid or exists on a different blockchain instance.
- **Solution**: 
  - If you restart the Hardhat Node (Terminal 1), the blockchain state wipes clean. You **must** redeploy the contract (`npm run deploy` in Terminal 2) and update the `CONTRACT_ADDRESS` inside your `backend/.env` file.
  - Restart the backend server so the environment configurations reload.

### 2. Node Connection Error: `Verification failed. Is the blockchain node running?`
- **Root Cause**: The backend cannot establish a connection to port `8545`.
- **Solution**: 
  - Verify that Terminal 1 (Hardhat Node) is running.
  - Make sure `RPC_URL` in `backend/.env` is set to `http://127.0.0.1:8545` (or `http://localhost:8545`).
  - Verify that your firewall is not blocking incoming or outgoing requests on port `8545`.

### 3. MongoDB Connection Timeout
- **Root Cause**: The MongoDB Daemon is not running locally.
- **Solution (Windows)**:
  - Press `Win + R`, type `services.msc`, and press Enter.
  - Locate **MongoDB Server (MongoDB)** in the list.
  - If it is stopped, right-click and select **Start**.
  - Alternatively, run `net start MongoDB` from an Administrator command prompt.

### 4. JWT Authorization / "Invalid Token" Error
- **Root Cause**: The `JWT_SECRET` key has changed in the backend, rendering current client tokens signature-invalid.
- **Solution**: 
  - Log out of the web client, clear browser storage (cookies & local storage), and log back in to generate a fresh token signed with the updated key.