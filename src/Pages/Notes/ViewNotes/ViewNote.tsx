import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../../Components/Layout/Layout';
import './ViewNote.css';
import { GetNoteById, DeleteNote, UploadFile , GetSharedWithMe, DownloadNote, RateNote, GetNoteRatings} from '../../../services/noteservices';
import type { NoteData } from '../../../Type/type';
import ShareModal from '../ShareNote/ShareNote';
import StarRating from '../../../Components/StarRating/StarRating';
import { UploadToGoogleDrive, UploadToOneDrive} from '../../../services/authservices';
import { GetGoogleAuthUrl , GetOneDriveAuthUrl} from '../../../services/authservices';

const ViewNote: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState<NoteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isShared, setIsShared] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [avgRating, setAvgRating] = useState<number | null>(null);
  const [totalRatings, setTotalRatings] = useState<number | null>(null);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchNote = async () => {
    try {
      setLoading(true);
      // First try to get owned note
      try {
        const data = await GetNoteById(Number(id));
        setNote(data);
      } catch {
        // If not found, try shared notes
        const sharedNotes = await GetSharedWithMe();
        const sharedNote = sharedNotes.find((n: any) => n.id === Number(id));
        if (sharedNote) {
          setNote(sharedNote);
          setIsShared(true);  // ← mark as shared
        } else {
          setError('Note not found');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load note');
    } finally {
      setLoading(false);
    }
  };

    void fetchNote();
  }, [id]);

  const handleDelete = async () => {
    try {
      await DeleteNote(Number(id));
      navigate('/notes');
    } catch (err: any) {
      setError(err.message || 'Failed to delete note');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await UploadFile(Number(id), file, file.type);
      alert('File uploaded successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to upload file');
    }
  };

  const handleRate = async (rating: number) => {
    try {
      await RateNote(Number(id), rating);
    } catch (err: any) {
      setError(err.message || 'Failed to rate note');
    }
  }

  const handleGoogleDrive = async () => {
    try {
      setError('');
      setSuccess('');

      const data = await UploadToGoogleDrive(Number(id));
      setSuccess(`Note uploaded to Google Drive! ${data.drive_link}`);
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to upload to Google Drive';
      const authUrl = err?.responseData?.auth_url || err?.responseData?.authUrl || err?.responseData?.url || err?.responseData?.redirect_url;
      const shouldConnectGoogleDrive = authUrl || /connect|connected|google drive|not connected|oauth|auth/i.test(errorMessage.toLowerCase());

      if (shouldConnectGoogleDrive) {
        try {
          const authData = await GetGoogleAuthUrl();
          const resolvedAuthUrl = authUrl || authData?.auth_url || authData?.authUrl || authData?.url || authData?.redirect_url || authData?.redirectUrl;

          if (resolvedAuthUrl) {
            window.location.href = resolvedAuthUrl;
            return;
          }
        } catch (authErr: any) {
          console.error('Auth Error:', authErr);
          setError(authErr?.message || 'Unable to start Google Drive connection');
          return;
        }
      }

      setError(errorMessage);
    }
  };

  const handleOneDrive = async () => {
    try {
      setError('');
      setSuccess('');

      const data = await UploadToOneDrive(Number(id));
      setSuccess(`Note uploaded to OneDrive! ${data.drive_link}`);
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to upload to OneDrive';
      const authUrl = err?.responseData?.auth_url || err?.responseData?.authUrl || err?.responseData?.url || err?.responseData?.redirect_url;
      const shouldConnectOneDrive = authUrl || /connect|connected|onedrive|not connected|oauth|auth/i.test(errorMessage.toLowerCase());

      if (shouldConnectOneDrive) {
        try {
          const authData = await GetOneDriveAuthUrl();
          const resolvedAuthUrl = authUrl || authData?.auth_url || authData?.authUrl || authData?.url || authData?.redirect_url || authData?.redirectUrl;

          if (resolvedAuthUrl) {
            window.location.href = resolvedAuthUrl;
            return;
          }
        } catch (authErr: any) {
          console.error('Auth Error:', authErr);
          setError(authErr?.message || 'Unable to start OneDrive connection');
          return;
        }
      }

      setError(errorMessage);
    }
  };

  useEffect(() => {
    const fetchRating = async () => {
      try {
        const data = await GetNoteRatings(Number(id));
        setAvgRating(data.average_rating);
        setTotalRatings(data.total_ratings);
      } catch {
        console.error('Failed to fetch rating');
      }
    };

    void fetchRating();
  }, [id]);

  if (loading) return <DashboardLayout><p className="loading">Loading note...</p></DashboardLayout>;
  if (error) return <DashboardLayout><p className="error-message">{error}</p></DashboardLayout>;
  if (!note) return <DashboardLayout><p>Note not found</p></DashboardLayout>;
  

  return (
    <DashboardLayout>
      <div className="viewnote-page">

        <div className="breadcrumb">
          <span onClick={() => navigate('/notes')}>My Notes</span>
          <span> , </span>
          <span className="active">{note.title}</span>
        </div>

        <div className="viewnote-container">

          <div className="viewnote-main">

            <div className="viewnote-header">
              <div className="viewnote-meta">
                <span>Last edited {new Date (note.update_at).toLocaleDateString()}</span>
                <span>{note.content_type}</span>
                {note.is_pinned && <span>📌 Pinned</span>}
              </div>

              <div className="note-rating-display">
                <span className="avg-stars">
                  {[1, 2, 3, 4, 5].map(star => (
                    <span key={star} className={`star ${star <= (avgRating ?? 0) ? 'active' : ''}`}>★</span>
                  ))}
                </span>
                <span className="rating-count">{avgRating ?? '-'} /5 ({totalRatings ?? 0} ratings)</span>
              </div>
            </div>

            <h1 className="viewnote-title">{note.title}</h1>

            <div className="viewnote-actions">
              {!isShared && (
                <>
                  <button onClick={() => navigate(`/notes/edit/${id}`)}>Edit</button>
                  <button className="delete" onClick={handleDelete}>Delete</button>
                  <button onClick={() => setShareModalOpen(true)}> Share</button>
                  <ShareModal isOpen={shareModalOpen} onClose={()=> setShareModalOpen(false)} />
                  <button onClick={() => navigate(`/notes/sendemail`)}>Send Email</button>
                  <label className="upload-file-btn">
                    📎 Upload File
                    <input
                      type="file"
                      accept=".png,.jpg,.jpeg,.pdf,.txt"
                      onChange={handleFileUpload}
                      style={{ display: 'none' }}
                    />
                  </label>
                  
                </>
              )}
              
              {isShared && (
                <p className="shared-badge">You have read-only access to this note</p>
              )}
            </div>

            {success && <p className="success-message">{success}</p>}
            {error && <p className="error-message">{error}</p>}

            <div
              className="viewnote-content"
              dangerouslySetInnerHTML={{ __html: note.content }}
            /> 
            
            <StarRating
              noteId={Number(id)}
              isOwner={!isShared}
              onRate={handleRate}
            />

            
          </div>
          <div className="viewnote-actions">
              <button onClick={() => DownloadNote(Number(id))}>
                Download PDF
              </button>
              <button onClick={handleGoogleDrive}>
                ☁️ Backup to Google Drive
              </button>
              <button onClick={handleOneDrive}>
                🗘 Backup to OneDrive
              </button>
            </div>

        </div>
      </div>
    </DashboardLayout>
  );
};

export default ViewNote;