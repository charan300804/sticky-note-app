import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import NoteModal from '../components/NoteModal';
import { toast } from 'react-hot-toast';
import './Dashboard.css';

const NOTE_COLORS = [
    { bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', accent: '#764ba2' },
    { bg: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', accent: '#f5576c' },
    { bg: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', accent: '#00f2fe' },
    { bg: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', accent: '#38f9d7' },
    { bg: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', accent: '#fee140' },
    { bg: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)', accent: '#fbc2eb' },
];

const Dashboard = () => {
    const [notes, setNotes] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingNote, setEditingNote] = useState(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [viewArchived, setViewArchived] = useState(false);
    const [categoryFilter, setCategoryFilter] = useState('All');
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => { fetchNotes(); }, [viewArchived]);

    const fetchNotes = async (showLoading = true) => {
        try {
            if (showLoading) setLoading(true);
            const res = await axios.get(`/notes?archived=${viewArchived}`);
            setNotes(prevNotes => {
                return res.data.map(fetchedNote => {
                    const existingNote = prevNotes.find(n => n._id === fetchedNote._id);
                    if (existingNote && existingNote.updatedAt === fetchedNote.updatedAt) {
                        return { ...fetchedNote, verificationStatus: existingNote.verificationStatus };
                    }
                    return { ...fetchedNote, verificationStatus: null };
                });
            });
        } catch (err) {
            console.error('Failed to fetch notes', err);
        } finally {
            if (showLoading) setLoading(false);
        }
    };

    const handleSaveNote = async (noteData, id = null) => {
        const loadingToast = toast.loading(id ? 'Updating note & blockchain...' : 'Creating note & blockchain...');
        try {
            if (id) {
                await axios.put(`/notes/${id}`, noteData);
                toast.success('Note updated and secured on blockchain!', { id: loadingToast });
            }
            else {
                const res = await axios.post('/notes', noteData);
                let msg = 'Note created and secured on blockchain!';
                if (res.data.isShared && res.data.sharingKey) {
                    msg = `Note created! SHARE KEY: ${res.data.sharingKey}`;
                    // Copy to clipboard automatically for convenience
                    try { navigator.clipboard.writeText(res.data.sharingKey); } catch (e) {}
                }
                toast.success(msg, { id: loadingToast, duration: 6000 });
            }
            fetchNotes(false);
            closeModal();
        } catch (err) {
            console.error('Failed to save note', err);
            toast.error(err.response?.data?.error || 'Failed to save note', { id: loadingToast });
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this note? This cannot be undone.')) {
            const loadingToast = toast.loading('Deleting note...');
            try {
                await axios.delete(`/notes/${id}`);
                toast.success('Note deleted successfully', { id: loadingToast });
                fetchNotes(false);
            }
            catch (err) {
                console.error('Failed to delete note', err);
                toast.error('Failed to delete note', { id: loadingToast });
            }
        }
    };

    const handleVerify = async (id) => {
        setNotes(prev => prev.map(n => n._id === id ? { ...n, verificationStatus: 'loading' } : n));
        const loadingToast = toast.loading('Verifying with blockchain...');
        try {
            const res = await axios.get(`/notes/${id}/verify`);
            setNotes(prev => prev.map(n => n._id === id ? { ...n, verificationStatus: res.data.verified ? 'verified' : 'tampered' } : n));
            if (res.data.verified) {
                toast.success('Note verified! Data is intact.', { id: loadingToast });
            } else {
                toast.error('Warning: Note has been tampered!', { id: loadingToast, duration: 5000 });
            }
        } catch (err) {
            setNotes(prev => prev.map(n => n._id === id ? { ...n, verificationStatus: 'error' } : n));
            toast.error('Verification failed. Is the blockchain node running?', { id: loadingToast });
        }
    };

    const handleArchive = async (id, isArchived) => {
        try {
            await axios.patch(`/notes/${id}/archive`, { isArchived: !isArchived });
            toast.success(isArchived ? 'Note unarchived' : 'Note archived');
            fetchNotes(false);
        } catch (err) {
            toast.error('Failed to update archive status');
        }
    };

    const exportCertificate = (note) => {
        const cert = `
STICKY NOTE - INTEGRITY CERTIFICATE
------------------------------------
Title: ${note.title}
Category: ${note.category}
Date Created: ${new Date(note.createdAt).toLocaleString()}
Last Updated: ${new Date(note.updatedAt).toLocaleString()}
Blockchain Hash: ${note.blockchainHash}
Transaction Hash: ${note.transactionHash}
------------------------------------
Content:
${note.content}
------------------------------------
Status: VERIFIED ON BLOCKCHAIN
`;
        const element = document.createElement("a");
        const file = new Blob([cert], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = `Certificate_${note.title.replace(/\s+/g, '_')}.txt`;
        document.body.appendChild(element);
        element.click();
        toast.success('Certificate downloaded!');
    };

    const handleLogout = () => { logout(); navigate('/'); };
    const openNewNoteModal = () => { setEditingNote(null); setIsModalOpen(true); };
    const openEditModal = (note) => { setEditingNote(note); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingNote(null); };

    const filteredNotes = notes.filter(n => {
        const matchesSearch = n.title.toLowerCase().includes(search.toLowerCase()) ||
            n.content.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = categoryFilter === 'All' || n.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    const getFirstName = (name) => name?.split(' ')[0] || 'User';
    const getInitials = (name) => name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'U';
    const getGreeting = () => {
        const h = new Date().getHours();
        if (h < 12) return 'Good morning';
        if (h < 17) return 'Good afternoon';
        return 'Good evening';
    };

    if (loading) return (
        <div className="dash-loading">
            <div className="dash-spinner" />
            <p>Loading your notes...</p>
        </div>
    );

    return (
        <div className="dash-root">
            {/* ── SIDEBAR ── */}
            <aside className="dash-sidebar">
                <div className="dash-logo">📝 <span>Sticky Note</span></div>

                <nav className="dash-nav">
                    <div className={`dash-nav-item ${!viewArchived ? 'active' : ''}`} onClick={() => setViewArchived(false)}>
                        <span className="dash-nav-icon">🏠</span> Dashboard
                    </div>
                    <div className={`dash-nav-item ${viewArchived ? 'active' : ''}`} onClick={() => setViewArchived(true)}>
                        <span className="dash-nav-icon">📁</span> Archived
                    </div>
                    <div className="dash-nav-item" onClick={openNewNoteModal}>
                        <span className="dash-nav-icon">✏️</span> New Note
                    </div>
                </nav>

                <div className="dash-sidebar-footer">
                    <div className="dash-avatar">{getInitials(user?.name)}</div>
                    <div className="dash-user-info">
                        <div className="dash-user-name">{user?.name}</div>
                        <div className="dash-user-email">{user?.email}</div>
                    </div>
                    <button className="dash-logout-btn" onClick={handleLogout} title="Logout">⏻</button>
                </div>
            </aside>

            {/* ── MAIN ── */}
            <main className="dash-main">
                {/* Top Bar */}
                <div className="dash-topbar">
                    <div>
                        <p className="dash-greeting">{getGreeting()}, {getFirstName(user?.name)} 👋</p>
                        <h1 className="dash-page-title">{viewArchived ? 'Archived Notes' : 'My Notes'}</h1>
                    </div>
                    <div className="dash-topbar-right">
                        <div className="dash-search">
                            <span className="dash-search-icon">🔍</span>
                            <input
                                type="text"
                                placeholder="Search notes..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                        <div className="dash-filters">
                            <select
                                className="dash-filter-select"
                                value={categoryFilter}
                                onChange={e => setCategoryFilter(e.target.value)}
                            >
                                <option value="All">All Categories</option>
                                <option value="General">General</option>
                                <option value="Work">Work</option>
                                <option value="Personal">Personal</option>
                                <option value="Ideas">Ideas</option>
                                <option value="Important">Important</option>
                            </select>
                        </div>
                        <button className="dash-create-btn" onClick={openNewNoteModal}>
                            + Create Note
                        </button>
                    </div>
                </div>

                {/* Stats */}
                <div className="dash-stats">
                    <div className="dash-stat-card stat-purple">
                        <div className="dash-stat-icon">📝</div>
                        <div>
                            <div className="dash-stat-num">{notes.length}</div>
                            <div className="dash-stat-label">Total Notes</div>
                        </div>
                    </div>
                    <div className="dash-stat-card stat-blue">
                        <div className="dash-stat-icon">✅</div>
                        <div>
                            <div className="dash-stat-num">{notes.filter(n => n.verificationStatus === 'verified').length}</div>
                            <div className="dash-stat-label">Verified</div>
                        </div>
                    </div>
                    <div className="dash-stat-card stat-pink">
                        <div className="dash-stat-icon">🔗</div>
                        <div>
                            <div className="dash-stat-num">{notes.filter(n => n.transactionHash && n.transactionHash !== 'pending' && n.transactionHash !== 'dummy_tx_hash_for_dev').length}</div>
                            <div className="dash-stat-label">On Blockchain</div>
                        </div>
                    </div>
                    <div className="dash-stat-card stat-green">
                        <div className="dash-stat-icon">📅</div>
                        <div>
                            <div className="dash-stat-num">
                                {notes.filter(n => {
                                    const d = new Date(n.updatedAt);
                                    const now = new Date();
                                    return d.toDateString() === now.toDateString();
                                }).length}
                            </div>
                            <div className="dash-stat-label">Today</div>
                        </div>
                    </div>
                </div>

                {/* Notes Grid */}
                {filteredNotes.length === 0 ? (
                    <div className="dash-empty">
                        <div className="dash-empty-icon">📭</div>
                        <h2>{search ? 'No notes match your search' : 'No notes yet'}</h2>
                        <p>{search ? 'Try a different keyword' : 'Start by creating your first blockchain-secured note!'}</p>
                        {!search && (
                            <button className="dash-create-btn" onClick={openNewNoteModal}>
                                + Create Your First Note
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="dash-notes-grid">
                        {filteredNotes.map((note, idx) => {
                            const color = NOTE_COLORS[idx % NOTE_COLORS.length];
                            return (
                                <div className="dash-note-card" key={note._id}>
                                    <div className="dash-note-stripe" style={{ background: color.bg }} />
                                    <div className="dash-note-body">
                                        <div className="dash-note-top">
                                            <div>
                                                <span className="dash-note-category">{note.category}</span>
                                                <h3 className="dash-note-title">{note.title}</h3>
                                            </div>
                                            <span className="dash-note-date">
                                                {new Date(note.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                            </span>
                                        </div>
                                        <p className="dash-note-content">{note.content}</p>
                                        <div className="dash-note-footer">
                                            <button
                                                className={`dash-verify-btn ${note.verificationStatus || ''}`}
                                                onClick={() => handleVerify(note._id)}
                                            >
                                                {note.verificationStatus === 'loading' && '⏳ Verifying...'}
                                                {note.verificationStatus === 'verified' && '✅ Verified'}
                                                {note.verificationStatus === 'tampered' && '❌ Tampered'}
                                                {note.verificationStatus === 'error' && '⚠️ Error'}
                                                {!note.verificationStatus && '🔗 Verify'}
                                            </button>
                                            <div className="dash-note-actions">
                                                <button className="dash-action-btn edit" onClick={() => exportCertificate(note)} title="Export Certificate">📜</button>
                                                {note.isShared && (
                                                    <>
                                                        <button 
                                                            className="dash-action-btn share" 
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                const url = `${window.location.origin}/share/${note._id}`;
                                                                navigator.clipboard.writeText(url);
                                                                toast.success('Link copied!');
                                                            }} 
                                                            title="Copy Share Link"
                                                        >
                                                            🔗
                                                        </button>
                                                        <button 
                                                            className="dash-action-btn key" 
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                navigator.clipboard.writeText(note.sharingKey);
                                                                toast.success('Access Key copied!');
                                                            }} 
                                                            title="Copy Access Key"
                                                        >
                                                            🔑
                                                        </button>
                                                    </>
                                                )}
                                                <button className="dash-action-btn edit" onClick={() => openEditModal(note)} title="Edit">✏️</button>
                                                <button className="dash-action-btn archive" onClick={() => handleArchive(note._id, note.isArchived)} title={note.isArchived ? "Unarchive" : "Archive"}>
                                                    {note.isArchived ? "📤" : "📥"}
                                                </button>
                                                <button className="dash-action-btn del" onClick={() => handleDelete(note._id)} title="Delete">🗑️</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>

            <NoteModal isOpen={isModalOpen} onClose={closeModal} onSave={handleSaveNote} note={editingNote} />
        </div>
    );
};

export default Dashboard;
