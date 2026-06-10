import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import './SharedNoteView.css';

const SharedNoteView = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [key, setKey] = useState('');
    const [step, setStep] = useState(1); // 1: Email, 2: Key, 3: Note
    const [note, setNote] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmitEmail = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const normalizedEmail = email.trim().toLowerCase();
            const res = await axios.post(`/notes/shared/${id}/access`, { email: normalizedEmail });
            if (res.data.step === 1) {
                setStep(2);
                toast.success('Email verified! Please enter the access key.');
            }
        } catch (err) {
            toast.error(err.response?.data?.error || 'Access denied');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitKey = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await axios.post(`/notes/shared/${id}/access`, { email, key });
            if (res.data.verified) {
                setNote(res.data);
                setStep(3);
                toast.success('Access granted!');
            }
        } catch (err) {
            toast.error(err.response?.data?.error || 'Invalid key');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="shared-root">
            <div className="shared-container">
                <div className="shared-card">
                    <div className="shared-header">
                        <div className="shared-logo">📝 Sticky Note</div>
                        <h1>Secure Shared Access</h1>
                        <p className="shared-subtitle">
                            {step === 1 && "This note is shared with a specific person. Enter your email to proceed."}
                            {step === 2 && "Email verified. Now enter the 8-character hash value (access key)."}
                            {step === 3 && "Verification successful! You are viewing a blockchain-secured note."}
                        </p>
                    </div>

                    {step === 1 && (
                        <form onSubmit={handleSubmitEmail} className="shared-form">
                            <div className="shared-group">
                                <label>Your Email Address</label>
                                <input 
                                    type="email" 
                                    placeholder="Enter the recipient email..."
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    required
                                    autoFocus
                                />
                            </div>
                            <button type="submit" className="shared-btn" disabled={loading}>
                                {loading ? "Verifying..." : "Continue"}
                            </button>
                        </form>
                    )}

                    {step === 2 && (
                        <form onSubmit={handleSubmitKey} className="shared-form">
                            <div className="shared-group">
                                <label>Access Key (Hash Value)</label>
                                <input 
                                    type="text" 
                                    placeholder="Enter the 8-character key..."
                                    value={key}
                                    onChange={e => setKey(e.target.value.toUpperCase())}
                                    required
                                    maxLength={8}
                                    autoFocus
                                />
                            </div>
                            <div className="shared-form-actions">
                                <button type="button" className="shared-btn-back" onClick={() => setStep(1)}>Back</button>
                                <button type="submit" className="shared-btn" disabled={loading}>
                                    {loading ? "Verifying..." : "View Note"}
                                </button>
                            </div>
                        </form>
                    )}

                    {step === 3 && note && (
                        <div className="shared-note-display dash-fade-in">
                            <div className="shared-note-meta">
                                <span className="shared-tag">{note.category}</span>
                                <span className="shared-date">{new Date(note.createdAt).toLocaleDateString()}</span>
                            </div>
                            <h2 className="shared-note-title">{note.title}</h2>
                            <div className="shared-note-content">{note.content}</div>
                            
                            <div className="shared-note-footer">
                                <div className="shared-integrity">
                                    <span className="shared-check">✅</span>
                                    <div>
                                        <strong>Verified Integrity</strong>
                                        <code>{note.blockchainHash.substring(0, 16)}...</code>
                                    </div>
                                </div>
                                <button className="shared-btn-close" onClick={() => navigate('/')}>Done</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SharedNoteView;
