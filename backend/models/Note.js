const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    blockchainHash: {
        type: String,
        required: true,
    },
    transactionHash: {
        type: String,
        required: true,
    },
    category: {
        type: String,
        default: 'General',
        enum: ['General', 'Work', 'Personal', 'Ideas', 'Important']
    },
    isArchived: {
        type: Boolean,
        default: false
    },
    isShared: {
        type: Boolean,
        default: false
    },
    recipientEmail: {
        type: String,
        default: ''
    },
    sharingKey: {
        type: String,
        default: ''
    }
}, { timestamps: true });

module.exports = mongoose.model('Note', noteSchema);
