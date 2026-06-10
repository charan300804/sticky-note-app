import React, { useState, useEffect } from 'react';

const NoteModal = ({ isOpen, onClose, onSave, note = null }) => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [category, setCategory] = useState('General');
    const [isShared, setIsShared] = useState(false);
    const [recipientEmail, setRecipientEmail] = useState('');

    const CATEGORIES = ['General', 'Work', 'Personal', 'Ideas', 'Important'];

    useEffect(() => {
        if (note) {
            setTitle(note.title);
            setContent(note.content);
            setCategory(note.category || 'General');
            setIsShared(note.isShared || false);
            setRecipientEmail(note.recipientEmail || '');
        } else {
            setTitle('');
            setContent('');
            setCategory('General');
            setIsShared(false);
            setRecipientEmail('');
        }
    }, [note, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        const normalizedRecipientEmail = recipientEmail.trim().toLowerCase();
        onSave({ title, content, category, isShared, recipientEmail: normalizedRecipientEmail }, note ? note._id : null);
    };

    return (
        <div className="dash-modal-overlay" onClick={onClose}>
            <div className="dash-modal-content" onClick={e => e.stopPropagation()}>
                <div className="dash-modal-header">
                    <h3 className="dash-modal-title">{note ? 'Edit Note' : 'Create Note'}</h3>
                    <button className="dash-modal-close" onClick={onClose}>&times;</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="dash-form-group">
                        <label>Title</label>
                        <input
                            type="text"
                            className="dash-form-input"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            required
                            placeholder="Enter note title..."
                            autoFocus
                        />
                    </div>
                    <div className="dash-form-group">
                        <label>Content</label>
                        <textarea
                            className="dash-form-input dash-textarea"
                            value={content}
                            onChange={e => setContent(e.target.value)}
                            required
                            placeholder="Write your note here..."
                        />
                    </div>

                    <div className="dash-form-group">
                        <label>Category</label>
                        <select
                            className="dash-form-input"
                            value={category}
                            onChange={e => setCategory(e.target.value)}
                        >
                            {CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    <div className="dash-share-section">
                        <div className="dash-share-toggle">
                            <label className="dash-switch">
                                <input
                                    type="checkbox"
                                    checked={isShared}
                                    onChange={e => setIsShared(e.target.checked)}
                                />
                                <span className="dash-slider round"></span>
                            </label>
                            <span className="dash-share-label">Share this note</span>
                        </div>

                        {isShared && (
                            <div className="dash-form-group dash-fade-in" style={{ marginTop: '10px' }}>
                                <label>Recipient Email</label>
                                <input
                                    type="email"
                                    className="dash-form-input"
                                    value={recipientEmail}
                                    onChange={e => setRecipientEmail(e.target.value)}
                                    placeholder="Enter recipient's email..."
                                    required={isShared}
                                />
                                <p className="dash-input-hint">Only this person can see the note using a hash key.</p>
                            </div>
                        )}
                        
                        {note && note.sharingKey && isShared && (
                            <div className="dash-share-key-box">
                                <div style={{ marginBottom: '15px' }}>
                                    <label>Share Link</label>
                                    <div className="dash-key-display">
                                        <code style={{ fontSize: '0.8rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {`${window.location.origin}/share/${note._id}`}
                                        </code>
                                        <button 
                                            type="button" 
                                            onClick={() => {
                                                navigator.clipboard.writeText(`${window.location.origin}/share/${note._id}`);
                                                alert('Link copied!');
                                            }}
                                            className="dash-copy-btn"
                                            title="Copy Link"
                                        >
                                            🔗
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label>Access Key (Hash Value)</label>
                                    <div className="dash-key-display">
                                        <code>{note.sharingKey}</code>
                                        <button 
                                            type="button" 
                                            onClick={() => {
                                                navigator.clipboard.writeText(note.sharingKey);
                                                alert('Key copied!');
                                            }}
                                            className="dash-copy-btn"
                                            title="Copy Key"
                                        >
                                            📋
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="dash-modal-actions">
                        <button type="button" className="dash-btn-cancel" onClick={onClose}>Cancel</button>
                        <button type="submit" className="dash-btn-save">Save Note</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NoteModal;
