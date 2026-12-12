import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import './PinnedNotes.css'
import DashboardLayout from "../../../Components/Layout/Layout";
import { DeleteNote, GetPinnedNotes } from "../../../services/noteservices";
import type { NoteData } from "../../../Type/type";

const PinnedNotes: React.FC = () => {
    const navigate = useNavigate();
    const [notes, setNotes] = useState<NoteData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchPinnedNotes = async () => {
        try {
            setLoading(true);
            const data = await GetPinnedNotes();
            setNotes(data.results);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch pinned notes');
        } finally {
            setLoading (false);
        }
        };

        void fetchPinnedNotes();
    }, []);

    const handleDelete = async (id: number) => {
        try {
            await DeleteNote(id);
            setNotes(notes.filter(note => note.id !== id));
        } catch (err: any) {
            setError(err.message || "Failed to delete note");
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    if (loading) return <DashboardLayout><p className="loading">Loading pinned notes...</p></DashboardLayout>
    if (loading) return <DashboardLayout><p className="error-message">{error}</p></DashboardLayout>

    return (
        <DashboardLayout>
            <div className="pinned-page">
                <div className="pinned-head">
                    <h1>Pinned Notes</h1>
                    <p>Your most important notes, always at the top.</p>
                </div>

                {notes.length === 0 ? (
                    <div className="empty-s">
                        <p>No pinned note yet.</p>
                        <p>Pin a note from the editor to see it here.</p>
                        <button onClick={()=> navigate('/notes')}>Go to my notes</button>
                    </div>
                ) : (
                    <div className="notes-grid">
                        {notes.map(note => (
                            <div
                                key={note.id} 
                                className="note-card pinned"
                                onClick={() => navigate('/notes/${note.id}')}
                                >
                                    <div className="note-card-header">
                                        <span className="pin-icon">🖈</span>
                                        <span className="note-tag"> { note.content_type} </span>
                                    </div>
                                    <h3> { note.title } </h3>
                                    <p dangerouslySetInnerHTML={{ __html: note.content.substring(0, 100) + '...'}}/>
                                    <div className="note-card-footer">
                                        <span className="note-time"> {formatDate(note.update_at)} </span>
                                        <div className="note-actions">
                                            <button 
                                                className="action-btn edit"
                                                onClick={(e) => {e.stopPropagation(); navigate('/notes/edit/${note.id}'); }}
                                            >
                                                Edit
                                            </button>
                                            <button 
                                                className="action-btn delete"
                                                onClick={(e) => {e.stopPropagation(); handleDelete(note.id); }}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    )
}

export default PinnedNotes
