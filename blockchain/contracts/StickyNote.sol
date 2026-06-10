// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract StickyNote {
    address public owner;

    // Mapping from note ID (string representation of MongoDB ObjectId) to SHA256 Hash
    mapping(string => string) private noteHashes;

    // Event emitted when a hash is stored
    event HashStored(string indexed noteId, string noteHash, uint256 timestamp);

    modifier onlyOwner() {
        require(msg.sender == owner, "Caller is not the owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @dev Stores the SHA256 hash of a note (restricted to contract owner)
     * @param noteId The MongoDB ObjectId of the note
     * @param noteHash The SHA256 hash of the content
     */
    function storeHash(string memory noteId, string memory noteHash) public onlyOwner {
        noteHashes[noteId] = noteHash;
        emit HashStored(noteId, noteHash, block.timestamp);
    }

    /**
     * @dev Retrieves the stored SHA256 hash of a note
     * @param noteId The MongoDB ObjectId of the note
     * @return string The stored hash
     */
    function getHash(string memory noteId) public view returns (string memory) {
        return noteHashes[noteId];
    }
}
