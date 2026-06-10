import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Landing.css';

const Landing = () => {
    const { user } = useContext(AuthContext);

    return (
        <div className="landing-root">
            {/* Navbar */}
            <nav className="landing-nav">
                <div className="landing-nav-brand">📝 Sticky Note</div>
                <div className="landing-nav-links">
                    <a href="#features">Features</a>
                    <a href="#how-it-works">How It Works</a>
                    <a href="#tech">Tech Stack</a>
                    {user ? (
                        <Link to="/dashboard" className="landing-btn-primary">Go to Dashboard</Link>
                    ) : (
                        <>
                            <Link to="/login" className="landing-btn-outline">Login</Link>
                            <Link to="/register" className="landing-btn-primary">Sign Up Free</Link>
                        </>
                    )}
                </div>
            </nav>

            {/* Hero */}
            <section className="landing-hero">
                <div className="hero-glow glow-1"></div>
                <div className="hero-glow glow-2"></div>
                <div className="landing-hero-content">
                    <div className="hero-badge">🔗 Powered by Ethereum Blockchain</div>
                    <h1 className="hero-title">
                        Your Notes,<br />
                        <span className="gradient-text">Tamper-Proof.</span>
                    </h1>
                    <p className="hero-subtitle">
                        Sticky Note stores your personal notes in the cloud and anchors
                        their integrity to the Ethereum blockchain — so you always know your data is authentic.
                    </p>
                    <div className="hero-cta">
                        {user ? (
                            <Link to="/dashboard" className="landing-btn-primary large">Open Dashboard →</Link>
                        ) : (
                            <>
                                <Link to="/register" className="landing-btn-primary large">Get Started Free →</Link>
                                <Link to="/login" className="landing-btn-ghost large">Login</Link>
                            </>
                        )}
                    </div>
                    <div className="hero-stats">
                        <div className="stat-item"><span className="stat-num">SHA-256</span><span className="stat-label">Hashing</span></div>
                        <div className="stat-divider"></div>
                        <div className="stat-item"><span className="stat-num">JWT</span><span className="stat-label">Auth</span></div>
                        <div className="stat-divider"></div>
                        <div className="stat-item"><span className="stat-num">100%</span><span className="stat-label">Verifiable</span></div>
                    </div>
                </div>

                {/* Floating Note Cards Preview */}
                <div className="hero-visual">
                    <div className="preview-card card-1">
                        <div className="preview-card-title">📌 Meeting Notes</div>
                        <div className="preview-card-text">Q1 planning session highlights...</div>
                        <div className="preview-card-badge verified">✅ Verified</div>
                    </div>
                    <div className="preview-card card-2">
                        <div className="preview-card-title">💡 Ideas</div>
                        <div className="preview-card-text">New feature concepts for the team...</div>
                        <div className="preview-card-badge verified">✅ Verified</div>
                    </div>
                    <div className="preview-card card-3">
                        <div className="preview-card-title">🔐 Private Note</div>
                        <div className="preview-card-text">Blockchain hash: 0x3a7f2c...</div>
                        <div className="preview-card-badge">🔗 On-Chain</div>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="landing-features" id="features">
                <h2 className="section-title">Why <span className="gradient-text">Sticky Note?</span></h2>
                <p className="section-subtitle">Everything you need for secure, verifiable note-taking</p>
                <div className="features-grid">
                    <div className="feature-card">
                        <div className="feature-icon">🔐</div>
                        <h3>JWT Authentication</h3>
                        <p>Secure login with industry-standard JSON Web Tokens. Your session is encrypted and expires automatically.</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">🗄️</div>
                        <h3>Cloud Storage</h3>
                        <p>Notes stored securely in MongoDB Atlas — a globally distributed cloud database with high availability.</p>
                    </div>
                    <div className="feature-card featured">
                        <div className="feature-icon">⛓️</div>
                        <h3>Blockchain Integrity</h3>
                        <p>Every note's SHA-256 hash is anchored to the Ethereum blockchain. Detect tampering instantly with one click.</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">✏️</div>
                        <h3>Full CRUD</h3>
                        <p>Create, edit, and delete notes with a smooth modal interface. Each update regenerates and stores a new hash.</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">🔍</div>
                        <h3>Verify Anytime</h3>
                        <p>Click "Verify Note" on any card to instantly compare the current note against its blockchain fingerprint.</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">📱</div>
                        <h3>Responsive Design</h3>
                        <p>Fully responsive interface that works beautifully on desktop, tablet, and mobile devices.</p>
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="landing-how" id="how-it-works">
                <h2 className="section-title">How It <span className="gradient-text">Works</span></h2>
                <p className="section-subtitle">From note creation to blockchain verification in 4 simple steps</p>
                <div className="steps-container">
                    <div className="step">
                        <div className="step-number">01</div>
                        <div className="step-content">
                            <h3>Register & Login</h3>
                            <p>Create your account with a secure password. We hash it with bcrypt before storing.</p>
                        </div>
                    </div>
                    <div className="step-connector">→</div>
                    <div className="step">
                        <div className="step-number">02</div>
                        <div className="step-content">
                            <h3>Create a Note</h3>
                            <p>Write your note. A SHA-256 hash is automatically generated from the title + content + timestamp.</p>
                        </div>
                    </div>
                    <div className="step-connector">→</div>
                    <div className="step">
                        <div className="step-number">03</div>
                        <div className="step-content">
                            <h3>Stored On-Chain</h3>
                            <p>The hash is sent to a Solidity smart contract and permanently stored on the Ethereum blockchain.</p>
                        </div>
                    </div>
                    <div className="step-connector">→</div>
                    <div className="step">
                        <div className="step-number">04</div>
                        <div className="step-content">
                            <h3>Verify Integrity</h3>
                            <p>Click "Verify Note" anytime. The app recomputes the hash and compares it against the blockchain record.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Tech Stack */}
            <section className="landing-tech" id="tech">
                <h2 className="section-title">Built With <span className="gradient-text">Modern Tech</span></h2>
                <div className="tech-grid">
                    {[
                        { icon: '⚛️', name: 'React.js', desc: 'Frontend UI' },
                        { icon: '🟢', name: 'Node.js', desc: 'Backend Runtime' },
                        { icon: '🚂', name: 'Express.js', desc: 'REST API' },
                        { icon: '🍃', name: 'MongoDB', desc: 'Cloud Database' },
                        { icon: '💎', name: 'Solidity', desc: 'Smart Contract' },
                        { icon: '🔷', name: 'Ethers.js', desc: 'Blockchain Bridge' },
                        { icon: '⚡', name: 'Hardhat', desc: 'ETH Dev Env' },
                        { icon: '🔑', name: 'JWT + bcrypt', desc: 'Auth & Security' },
                    ].map((tech) => (
                        <div className="tech-card" key={tech.name}>
                            <div className="tech-icon">{tech.icon}</div>
                            <div className="tech-name">{tech.name}</div>
                            <div className="tech-desc">{tech.desc}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA Banner */}
            <section className="landing-cta-banner">
                <div className="cta-banner-glow"></div>
                <h2>Ready to secure your notes?</h2>
                <p>Join thousands of users trusting blockchain for note integrity.</p>
                <Link to="/register" className="landing-btn-primary large">
                    Create Your Free Account →
                </Link>
            </section>

            {/* Footer */}
            <footer className="landing-footer">
                <div className="footer-brand">📝 Sticky Note</div>
                <p>Blockchain-powered secure note-taking © {new Date().getFullYear()}</p>
                <div className="footer-links">
                    <Link to="/login">Login</Link>
                    <Link to="/register">Register</Link>
                </div>
            </footer>
        </div>
    );
};

export default Landing;
