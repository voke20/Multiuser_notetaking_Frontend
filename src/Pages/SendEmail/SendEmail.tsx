import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../Components/Layout/Layout';
import './SendEmail.css';
import { SendNoteEmail, GetNotes } from '../../services/noteservices';
import type { NoteData, Category} from '../../Type/type';
import { GetCategories } from '../../services/categoryservice';


const SendEmail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipientEmail, setRecipientEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [includePDF, setIncludePDF] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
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
      setCategories(categoriesData);
      setFilteredNotes(notesData.results);
      setFilteredNotes(notesData.results);
    } catch (err: any) {
      setError(err.message || 'Failed to load data');
    }
  };

    void fetchNote();
  }, [id]);
   
  const handleCategoryChange = async (categoryId: number | null) => {
    setSelectedCategory(categoryId);
    setSelectedNote(null);
    try {
      const notesData = await GetNotes(1, categoryId || undefined);
      setFilteredNotes(notesData.results);
    } catch (err: any) {
      setError(err.message || 'Failed to filter notes');
    }
  };
  const handleSend = async() => {
    if(!selectedNote) {
      setError("Provide receipient email");
      return;
    }

    if(!recipientEmail) {
      setError("Provide receipient email");
      return;
    }
    try {
      setLoading(true);
      setError('');
      await SendNoteEmail(selectedNote, {
        recipient_email: recipientEmail,
        include_attachments: includePDF
      }),
      
      setSuccess('Email sent successfully');
      setTimeout(() => navigate(-1), 2000);
    } catch (err: any) {
      setError(err.message || "Failed to send Email");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="send-email-page">

        <div className="send-email-header">
          <h1>Send via Email</h1>
          <p>Share this note securely with external recipients.</p>
        </div>

        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}

        <div className="send-email-form">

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
              <option value="">Choose a Notw</option>
              {filteredNotes.map(note => (
                <option key={note.id} value={note.id}>{note.title}</option>
              ))}
            </select>
          </div> 

          <div className="form-group">
            <label>RECIPIENT EMAIL</label>
            <div className="input-with-icon">
              <span>✉️</span>
              <input
                type="email"
                placeholder="colleague@company.com"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label>SUBJECT LINE</label>
            <input
              type="text"
              value={subject}
              placeholder='Enter Subject'
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>PERSONAL MESSAGE (OPTIONAL)</label>
            <textarea
              placeholder="Add a note to your email..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
            />
          </div>

          <div className="checkbox-group">
            <input
              type="checkbox"
              id="includePDF"
              checked={includePDF}
              onChange={(e) => setIncludePDF(e.target.checked)}
            />
            <label htmlFor="includePDF">Include note as PDF attachment</label>
          </div>

          <div className="send-email-actions">
            <button className="send-btn" onClick={handleSend} disabled={loading}>
              {loading ? 'Sending...' : '▶ Send Email'}
            </button>
            <button className="cancel-btn" onClick={() => navigate(-1)}>
              Cancel
            </button>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
};

export default SendEmail;