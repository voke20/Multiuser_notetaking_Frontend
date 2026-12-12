import React, { useState } from 'react';
import './ShareNote.css';
import { GetCategories } from '../../../services/categoryservice';
import { GetNotes, ShareNote } from '../../../services/noteservices';
import type {  NoteData, Category } from '../../../Type/type'; 
import { useParams } from 'react-router-dom';
import { SearchUsers } from '../../../services/authservices';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}
 
const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose }) => {
  const [searchInput, setSearchInput] = useState('');
  const [searchedUser, setSearchedUser] = useState<{ id: number; email: string } | null>(null);
  const { id } = useParams();
  const [sharing, setSharing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [notes, setNotes] = useState<NoteData[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<NoteData[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [selectedNote, setSelectedNote] = useState<number | null>(null);


  React.useEffect(() => {
    const fetchNote = async () => {
      try {
        const [categoriesData, notesData] = await Promise.all([
          GetCategories(),
          GetNotes(),
        ]);
        console.log('Fetched Notes:', notesData)
        setCategories(categoriesData);
        setNotes(notesData.results);
        setFilteredNotes(notesData.results);
      } catch (err: any) {
        setError(err.message || 'Failed to load data');
      }
    };

    void fetchNote();
  }, [id]);

  const handleCategoryChange = async (categoryId: number | null) => {
    setSelectedCategory(categoryId);
    if (!categoryId) {
      setFilteredNotes(notes);
    } else {
      setFilteredNotes(notes.filter(note => note.category === categoryId));
    }
  };

  const handleSearchUser = async() => {
    if(!searchInput) {
      setError("Please enter an email");
      return;
    }
    try {
      setLoading(true);
      setError('');
      const data = await SearchUsers(searchInput);
      setSearchedUser(data);
    }
    catch (err: any) {
      setError('User search failed');
      setSearchedUser(null);
    }finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!selectedNote) {
      setError('Please select a note');
      return;
    }
    if (!searchedUser) {
      setError('Please search for a user first');
      return;
    }
    try {
      setSharing(true);
      setError('');
      await ShareNote(selectedNote, searchedUser.id);
      setSuccess(`Note shared with ${searchedUser.email} successfully!`);
      setTimeout(() => {
        setSuccess('');
        onClose();
      }, 2000);
    } catch (err:any) {
      setError(err.message || 'Failed to share note');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>

        <div className="modal-header">
          <div>
            <h2>Share Note</h2>
            <p>Manage who can see and edit this document</p>
          </div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}

        <div className="form-group">
            <label>SELECT CATEGORY</label>
            <select
              value={selectedCategory || ''}
              onChange={(e) => handleCategoryChange(Number(e.target.value) || null)}
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>SELECT NOTE</label>
            <select
              value={selectedNote || ''}
              onChange={(e) => setSelectedNote(Number(e.target.value) || null)}
            >
              <option value="">Choose a Note</option>
              {filteredNotes.map(note => (
                <option key={note.id} value={note.id}>{note.title}</option>
              ))}
            </select>
          </div>

          

        {/* Add People */}
        <div className="add-people">
          <label>ADD PEOPLE</label>
            <div className="search-row">
              <div className="search-input">
                <span>🔍</span>
                <input
                  type="email"
                  placeholder="Enter user email"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>
              <button 
                className="search-btn"
                onClick={handleSearchUser}
                disabled = {loading}
                >
                  {loading ? 'Searching..' : 'Search'}
              </button>
            </div>
            {searchedUser && (
              <div className="found-user">
                <div className="user-avatar">
                  {searchedUser.email[0].toUpperCase()}
                </div>
                <p>{searchedUser.email}</p>
                <span className="found-badge">✅ Found</span>
              </div>
            )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <div className="modal-actions">
            <button className="cancel-btn" onClick={onClose}>Cancel</button>
            <button 
              className="send-btn"
              onClick={handleShare}
              disabled={sharing}
              >
                {sharing ? 'Sharing' : 'Share Note'}
                </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ShareModal;