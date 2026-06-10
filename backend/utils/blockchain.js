const { ethers } = require('ethers');
const crypto = require('crypto');

// This will interact with the blockchain smart contract
let contract = null;

const initBlockchain = async () => {
    try {
        if (!process.env.PRIVATE_KEY || !process.env.RPC_URL || !process.env.CONTRACT_ADDRESS) {
            console.log('Blockchain environment variables missing, blockchain integration disabled.');
            return;
        }

        const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);
        const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

        // ABI for StickyNote smart contract
        const abi = [
            "function storeHash(string memory noteId, string memory hash) public",
            "function getHash(string memory noteId) public view returns (string memory)"
        ];

        contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, abi, wallet);
        console.log('Ethers.js connected to blockchain contract.');
    } catch (err) {
        console.error('Blockchain initialization failed:', err);
    }
};

const storeNoteHash = async (noteId, hash) => {
    if (!contract) return "0x_dummy_tx_hash"; // For development if not connected
    try {
        const tx = await contract.storeHash(noteId.toString(), hash);
        await tx.wait();
        return tx.hash;
    } catch (err) {
        console.error('Failed to store hash on blockchain:', err);
        throw err;
    }
};

const getNoteHash = async (noteId) => {
    if (!contract) return "";
    try {
        return await contract.getHash(noteId.toString());
    } catch (err) {
        console.error('Failed to get hash from blockchain:', err);
        throw err;
    }
};

const generateHash = (title, content, timestamp) => {
    return crypto.createHash('sha256').update(`${title}${content}${timestamp}`).digest('hex');
};

module.exports = { initBlockchain, storeNoteHash, getNoteHash, generateHash };
