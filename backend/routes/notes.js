const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Note = require('../models/Note');
const { requireAuth } = require('../middleware/authMiddleware');
const { storeNoteHash, generateHash, getNoteHash } = require('../utils/blockchain');
const crypto = require('crypto');

// --- PUBLIC ROUTES (No Auth Required) ---

// Verify shared access and get note
router.post('/shared/:id/access', async (req, res) => {
    try {
        const { email, key } = req.body;
        const normalizedEmail = email?.trim().toLowerCase();
        console.log(`Access attempt for note ${req.params.id} by ${normalizedEmail}`);

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ error: 'Invalid Note ID format' });
        }

        const note = await Note.findById(req.params.id);
        console.log('[DEBUG] Step 2: Note found:', !!note);

        if (!note || !note.isShared) {
            console.warn('[DEBUG] Note not found or not shared');
            return res.status(404).json({ error: 'Shared note not found' });
        }

        console.log('[DEBUG] Step 3: RecipientEmail:', note.recipientEmail, 'InputEmail:', normalizedEmail);
        if (note.recipientEmail.trim().toLowerCase() !== normalizedEmail) {
            console.warn('[DEBUG] Email mismatch');
            return res.status(403).json({ error: 'Unauthorized: Email does not match recipient' });
        }

        if (!key) {
            console.log('[DEBUG] Step 4: Step 1 success, asking for key');
            return res.status(200).json({ step: 1, message: 'Email verified. Please enter the access key.' });
        }

        console.log('[DEBUG] Step 5: Checking key');
        if (note.sharingKey !== key) {
            console.warn('[DEBUG] Invalid key');
            return res.status(401).json({ error: 'Invalid access key' });
        }

        console.log('[DEBUG] Step 6: Success');
        res.json({
            title: note.title,
            content: note.content,
            category: note.category,
            createdAt: note.createdAt,
            blockchainHash: note.blockchainHash,
            verified: true
        });
    } catch (error) {
        console.error('Shared access error:', error);
        res.status(500).json({ error: 'Server error during shared access' });
    }
});

// --- PROTECTED ROUTES ---
router.use(requireAuth);

// Get all notes for user (non-archived by default)
router.get('/', async (req, res) => {
    try {
        const { archived } = req.query;
        const query = { userId: req.user.userId };
        if (archived === 'true') {
            query.isArchived = true;
        } else {
            query.isArchived = false;
        }
        const notes = await Note.find(query).sort({ createdAt: -1 });
        res.json(notes);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Create a new note
router.post('/', async (req, res) => {
    try {
        const { title, content, category, isShared, recipientEmail } = req.body;
        if (!title || title.trim().length < 3) {
            return res.status(400).json({ error: 'Title must be at least 3 characters long' });
        }
        if (!content || content.trim().length < 5) {
            return res.status(400).json({ error: 'Content must be at least 5 characters long' });
        }

        const newNote = new Note({
            title: title.trim(),
            content: content.trim(),
            userId: req.user.userId,
            category: category || 'General',
            blockchainHash: 'pending',
            transactionHash: 'pending',
            isShared: isShared || false,
            recipientEmail: (recipientEmail || '').trim().toLowerCase()
        });

        if (newNote.isShared) {
            // Generate a random 8-character sharing key (hash value)
            newNote.sharingKey = crypto.randomBytes(4).toString('hex').toUpperCase();
        }

        // We save first to get the _id and createdAt
        await newNote.save();

        // Generate SHA256 Hash
        const hash = generateHash(title, content, newNote.createdAt.toISOString());

        // Store in Blockchain
        let txHash = 'dummy_tx_hash_for_dev';
        try {
            txHash = await storeNoteHash(newNote._id.toString(), hash);
        } catch (bcError) {
            console.error('Blockchain error, using dummy hash. Error:', bcError.message);
        }

        // Update note with hash and tx
        newNote.blockchainHash = hash;
        newNote.transactionHash = txHash;
        await newNote.save();

        res.status(201).json(newNote);
    } catch (error) {
        console.error('Error creating note:', error);
        res.status(500).json({ error: 'Failed to create note. Please try again later.' });
    }
});

// Update a note
router.put('/:id', async (req, res) => {
    try {
        const { title, content, category, isArchived, isShared, recipientEmail } = req.body;
        const note = await Note.findOne({ _id: req.params.id, userId: req.user.userId });

        if (!note) {
            return res.status(404).json({ error: 'Note not found or unauthorized' });
        }

        note.title = title || note.title;
        note.content = content || note.content;
        note.category = category || note.category;
        if (typeof isArchived !== 'undefined') note.isArchived = isArchived;
        
        // Handle sharing update
        if (typeof isShared !== 'undefined') {
            if (isShared && !note.isShared) {
                // Enabling sharing for the first time
                note.sharingKey = crypto.randomBytes(4).toString('hex').toUpperCase();
            }
            note.isShared = isShared;
        }
        if (recipientEmail) note.recipientEmail = recipientEmail.trim().toLowerCase();

        // Regnerate hash with same createdAt to maintain consistency or use new timestamp?
        // Requirement says: "title + content + timestamp". We will use createdAt.
        const newHash = generateHash(note.title, note.content, note.createdAt.toISOString());

        let txHash = note.transactionHash;
        try {
            txHash = await storeNoteHash(note._id.toString(), newHash);
        } catch (bcError) {
            console.error('Blockchain error, using existing tx hash');
        }

        note.blockchainHash = newHash;
        note.transactionHash = txHash;

        await note.save();
        res.json(note);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Archive/Unarchive a note
router.patch('/:id/archive', async (req, res) => {
    try {
        const { isArchived } = req.body;
        const note = await Note.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.userId },
            { isArchived },
            { new: true }
        );
        if (!note) {
            return res.status(404).json({ error: 'Note not found or unauthorized' });
        }
        res.json(note);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete a note
router.delete('/:id', async (req, res) => {
    try {
        const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
        if (!note) {
            return res.status(404).json({ error: 'Note not found or unauthorized' });
        }
        res.json({ message: 'Note deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Verify note integrity
router.get('/:id/verify', async (req, res) => {
    try {
        const note = await Note.findOne({ _id: req.params.id, userId: req.user.userId });
        if (!note) {
            return res.status(404).json({ error: 'Note not found or unauthorized' });
        }

        const currentHash = generateHash(note.title, note.content, note.createdAt.toISOString());
        const bcHash = await getNoteHash(note._id.toString());

        if (currentHash === bcHash) {
            res.json({ verified: true, message: 'Valid: Database matches Blockchain' });
        } else {
            res.json({ verified: false, message: 'Tampered: Database mismatches Blockchain' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Verification failed' });
    }
});

module.exports = router;
