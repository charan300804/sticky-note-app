import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import './Auth.css';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await register(name, email, password);
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            {/* LEFT — Form Panel (swapped for Register) */}
            <div className="auth-right">
                <div className="auth-form-card">
                    <div className="auth-form-brand">📝 Sticky Note</div>
                    <h1 className="auth-form-title">Create Account</h1>
                    <p className="auth-form-subtitle">Start securing your notes on the blockchain</p>

                    {error && <div className="auth-error">⚠️ {error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="auth-input-group">
                            <label>Full Name</label>
                            <span className="auth-input-icon">👤</span>
                            <input
                                type="text"
                                className="auth-input"
                                placeholder="John Doe"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div className="auth-input-group">
                            <label>Email Address</label>
                            <span className="auth-input-icon">📧</span>
                            <input
                                type="email"
                                className="auth-input"
                                placeholder="you@example.com"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="auth-input-group">
                            <label>Password</label>
                            <span className="auth-input-icon">🔑</span>
                            <input
                                type="password"
                                className="auth-input"
                                placeholder="At least 6 characters"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                                minLength="6"
                            />
                        </div>
                        <button type="submit" className="auth-submit-btn" disabled={loading}>
                            {loading ? 'Creating Account...' : 'Create Account →'}
                        </button>
                    </form>

                    <p className="auth-switch-link">
                        Already have an account? <Link to="/login">Sign in here</Link>
                    </p>
                </div>
            </div>

            {/* RIGHT — Branding Panel (swapped for Register) */}
            <div className="auth-left">
                <div className="auth-blob blob-1" />
                <div className="auth-blob blob-2" />
                <div className="auth-blob blob-3" />
                <div className="auth-dots">
                    <span /><span /><span /><span /><span /><span />
                </div>
                <div className="auth-left-content">
                    <div className="auth-brand">📝 Sticky Note</div>
                    <h2 className="auth-left-title">Join Thousands of<br />Secure Note Takers.</h2>
                    <p className="auth-left-subtitle">
                        Create an account and start writing notes that are cryptographically secured on the Ethereum blockchain.
                    </p>
                    <div className="auth-perks">
                        <div className="auth-perk"><span className="auth-perk-icon">✅</span> Free forever — no credit card needed</div>
                        <div className="auth-perk"><span className="auth-perk-icon">⚡</span> Instant note creation and editing</div>
                        <div className="auth-perk"><span className="auth-perk-icon">🛡️</span> Tamper-proof blockchain verification</div>
                        <div className="auth-perk"><span className="auth-perk-icon">🌐</span> Access from anywhere, anytime</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
