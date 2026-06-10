import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Auth.css';

const AuthPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, register } = useContext(AuthContext);
    const navigate = useNavigate();

    const switchMode = (toLogin) => {
        setIsLogin(toLogin);
        setError('');
        setName('');
        setEmail('');
        setPassword('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            if (isLogin) {
                await login(email, password);
            } else {
                await register(name, email, password);
                setIsLogin(true);
                setError('');
                setName('');
                setEmail('');
                setPassword('');
                setLoading(false);
                return;
            }
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || (isLogin ? 'Login failed.' : 'Registration failed.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page-unified">
            {/* ── Sliding Overlay Panel ── */}
            <div className={`auth-overlay-panel ${isLogin ? 'overlay-right' : 'overlay-left'}`}>
                <div className="auth-blob blob-1" />
                <div className="auth-blob blob-2" />
                <div className="auth-blob blob-3" />
                <div className="auth-dots">
                    <span /><span /><span /><span /><span /><span />
                </div>

                {/* Shown when on Login (panel is on right) */}
                <div className={`overlay-content ${isLogin ? 'content-visible' : 'content-hidden'}`}>
                    <div className="auth-brand">📝 Sticky Note</div>
                    <h2 className="auth-left-title">New Here?</h2>
                    <p className="auth-left-subtitle">Sign up and start securing your notes on the Ethereum blockchain in seconds.</p>
                    <button className="overlay-switch-btn" onClick={() => switchMode(false)}>
                        Create Account →
                    </button>
                </div>

                {/* Shown when on Register (panel is on left) */}
                <div className={`overlay-content ${!isLogin ? 'content-visible' : 'content-hidden'}`}>
                    <div className="auth-brand">📝 Sticky Note</div>
                    <h2 className="auth-left-title">Welcome Back!</h2>
                    <p className="auth-left-subtitle">Already have an account? Sign in to access your blockchain-secured notes.</p>
                    <button className="overlay-switch-btn" onClick={() => switchMode(true)}>
                        ← Sign In
                    </button>
                </div>
            </div>

            {/* ── Login Form (always left side) ── */}
            <div className={`auth-form-panel form-login ${isLogin ? 'form-visible' : 'form-hidden'}`}>
                <div className="auth-form-card">
                    <div className="auth-form-brand">📝 Sticky Note</div>
                    <h1 className="auth-form-title">Welcome Back</h1>
                    <p className="auth-form-subtitle">Sign in to your account to continue</p>
                    {error && isLogin && <div className="auth-error">⚠️ {error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="auth-input-group">
                            <label>Email Address</label>
                            <span className="auth-input-icon">📧</span>
                            <input type="email" className="auth-input" placeholder="you@example.com"
                                value={email} onChange={e => setEmail(e.target.value)} required />
                        </div>
                        <div className="auth-input-group">
                            <label>Password</label>
                            <span className="auth-input-icon">🔑</span>
                            <input type="password" className="auth-input" placeholder="••••••••"
                                value={password} onChange={e => setPassword(e.target.value)} required />
                        </div>
                        <button type="submit" className="auth-submit-btn" disabled={loading}>
                            {loading ? 'Signing in...' : 'Sign In →'}
                        </button>
                    </form>
                    <p className="auth-switch-link">
                        No account? <span className="auth-switch-inline" onClick={() => switchMode(false)}>Create one free</span>
                    </p>
                </div>
            </div>

            {/* ── Register Form (always right side) ── */}
            <div className={`auth-form-panel form-register ${!isLogin ? 'form-visible' : 'form-hidden'}`}>
                <div className="auth-form-card">
                    <div className="auth-form-brand">📝 Sticky Note</div>
                    <h1 className="auth-form-title">Create Account</h1>
                    <p className="auth-form-subtitle">Start securing your notes on the blockchain</p>
                    {error && !isLogin && <div className="auth-error">⚠️ {error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="auth-input-group">
                            <label>Full Name</label>
                            <span className="auth-input-icon">👤</span>
                            <input type="text" className="auth-input" placeholder="John Doe"
                                value={name} onChange={e => setName(e.target.value)} required />
                        </div>
                        <div className="auth-input-group">
                            <label>Email Address</label>
                            <span className="auth-input-icon">📧</span>
                            <input type="email" className="auth-input" placeholder="you@example.com"
                                value={email} onChange={e => setEmail(e.target.value)} required />
                        </div>
                        <div className="auth-input-group">
                            <label>Password</label>
                            <span className="auth-input-icon">🔑</span>
                            <input type="password" className="auth-input" placeholder="At least 6 characters"
                                value={password} onChange={e => setPassword(e.target.value)} required minLength="6" />
                        </div>
                        <button type="submit" className="auth-submit-btn" disabled={loading}>
                            {loading ? 'Creating...' : 'Create Account →'}
                        </button>
                    </form>
                    <p className="auth-switch-link">
                        Have an account? <span className="auth-switch-inline" onClick={() => switchMode(true)}>Sign in here</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;
