import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import './Auth.css';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            {/* LEFT — Branding Panel */}
            <div className="auth-left">
                <div className="auth-blob blob-1" />
                <div className="auth-blob blob-2" />
                <div className="auth-blob blob-3" />
                <div className="auth-dots">
                    <span /><span /><span /><span /><span /><span />
                </div>
                <div className="auth-left-content">
                    <div className="auth-brand">📝 Sticky Note</div>
                    <h2 className="auth-left-title">Your Notes.<br />Secured by Blockchain.</h2>
                    <p className="auth-left-subtitle">
                        Every note you write is anchored to the Ethereum blockchain — tamper-proof and always verifiable.
                    </p>
                    <div className="auth-perks">
                        <div className="auth-perk"><span className="auth-perk-icon">🔐</span> JWT Secure Authentication</div>
                        <div className="auth-perk"><span className="auth-perk-icon">⛓️</span> Blockchain Integrity Verification</div>
                        <div className="auth-perk"><span className="auth-perk-icon">☁️</span> MongoDB Atlas Cloud Storage</div>
                        <div className="auth-perk"><span className="auth-perk-icon">🔒</span> SHA-256 Hash Fingerprinting</div>
                    </div>
                </div>
            </div>

            {/* RIGHT — Form Panel */}
            <div className="auth-right">
                <div className="auth-form-card">
                    <div className="auth-form-brand">📝 Sticky Note</div>
                    <h1 className="auth-form-title">Welcome Back</h1>
                    <p className="auth-form-subtitle">Sign in to your account to continue</p>

                    {error && <div className="auth-error">⚠️ {error}</div>}

                    <form onSubmit={handleSubmit}>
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
                                placeholder="••••••••"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="auth-submit-btn" disabled={loading}>
                            {loading ? 'Signing in...' : 'Sign In →'}
                        </button>
                    </form>

                    <p className="auth-switch-link">
                        Don't have an account? <Link to="/register">Create one free</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
