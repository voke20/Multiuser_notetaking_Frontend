import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../../Components/Layout/Layout';
import './SharedNotes.css';
import { GetSharedWithMe, GetMySharedNotes, RevokeShare, GetSharedHistory } from '../../../services/noteservices';
import { useNavigate } from 'react-router-dom';

interface SharedNote {
  id: number;
  note: {
    id: number; 
    title: string;
    content: string;
    update_at: string;
  };
  target?: number;
  target_email?: string;
  created_at: string;
}

interface SharedWithMeNote {
  id: number;
  title: string;
  content: string;
  owner: string;
  content_type: string;
  created_at: string;
  update_at: string;
  is_pinned: boolean;
  category: number;
}


const SharedNotes: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'withMe' | 'byMe' | 'history'>('withMe');
  const [sharedWithMe, setSharedWithMe] = useState<SharedWithMeNote[]>([]);
  const [mySharedNotes, setMySharedNotes] = useState<SharedNote[]>([]);
  const [sharedHistory, setSharedHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [historyFilter, setHistoryFilter] = useState('all');

  const filteredHistory = historyFilter === 'all'
    ? sharedHistory
    : sharedHistory.filter(item => item.share_type === historyFilter);

  useEffect(() => {
    const fetchData = async () => {
      try {
      setLoading(true);
      const [withMe, byMe] = await Promise.all([
        GetSharedWithMe(),
        GetMySharedNotes(),
      ]);
      const historyData = await GetSharedHistory();
    
      console.log('Shared with me:', withMe);
      console.log('My shared notes:', byMe); 
      console.log('History data:', historyData);
      console.log('First item:', withMe[0]);
      setSharedWithMe(withMe);
      setMySharedNotes(byMe);
      setSharedHistory(historyData);
    } catch (err: any) {
      console.error("FETCH ERROR:", err);
      console.error("RESPONSE DATA:", err?.responseData);
      console.error("STATUS:", err?.status);
      setError(err.message || 'Failed to fetch shared notes');
      } finally {
      setLoading(false);
      }
  };

    void fetchData();
  }, []);

  const handleRevoke = async (noteId: number, targetId: number) => {
    try {
      await RevokeShare(noteId, targetId);
      setMySharedNotes(mySharedNotes.filter(
        share => !(share.note.id === noteId && share.target === targetId)
      ));
    } catch (err: any) {
      setError(err.message || 'Failed to revoke share');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) return <DashboardLayout><p className="loading">Loading...</p></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="shared-page">

        <div className="shared-header">
          <h1>Shared Resources</h1>
          <p>Manage collaborative documents, permissions, and shared intelligence across your workspace.</p>
        </div>

        {error && <p className="error-message">{error}</p> }

        <div className="shared-tabs">
          <button
            className={`shared-tab ${activeTab === 'withMe' ? 'active' : ''}`}
            onClick={() => setActiveTab('withMe')}
          >
            Shared with Me
          </button>
          <button
            className={`shared-tab ${activeTab === 'byMe' ? 'active' : ''}`}
            onClick={() => setActiveTab('byMe')}
          >
            Shared by Me
          </button>
          <button
            className={`shared-tab ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            Share History
          </button>
        </div>

        <div className="shared-table-container">
          {activeTab === 'withMe' &&(
            <table className="shared-table">
              <thead>
                <tr>
                  <th>NOTE TITLE</th>
                  <th>OWNER</th>
                  <th>LAST ACTIVITY</th>
                  <th>ACCESS</th>
                </tr>
              </thead>
              <tbody>
                {sharedWithMe.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: '#999' }}>
                      No notes shared with you yet
                    </td>
                  </tr>
                ) : (
                  sharedWithMe.map(note => (
                    <tr key={note.id} className='note-table'>
                      <td>
                        <div className="note-title-cell">
                          <span className="note-icon">📄</span>
                          <p className="note-name">{note.title}</p>
                        </div>
                      </td>
                      <td>{note.owner}</td>
                      <td>{formatDate(note.created_at)}</td>
                      <td>
                        <button 
                          className="action-btn view"
                          onClick={() => navigate(`/notes/${note.id}`)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
          
          {activeTab === 'byMe' && (
            <table className="shared-table">
              <thead>
                <tr>
                  <th>NOTE TITLE</th>
                  <th>SHARED TO</th>
                  <th>DATE SHARED</th>
                  <th>ACCESS</th>
                  <th>DELETE</th>
                </tr>
              </thead>
              <tbody>
                {mySharedNotes.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: '#999' }}>
                      You haven't shared any notes yet
                    </td>
                  </tr>
                ) : (
                  mySharedNotes.map(share => (
                    <tr key={share.id} className='note-table'>
                      <td>
                        <div className="note-title-cell">
                          <span className="note-icon">📄</span>
                          <p className="note-name">{share.note.title}</p>
                        </div>
                      </td>
                      <td>{share.target_email || 'Unknown'}</td>
                      <td>{formatDate(share.created_at)}</td>
                      <td>
                        <button 
                          className="action-btn view"
                          onClick={() => navigate(`/notes/${share.note.id}`)}
                        >
                          View
                        </button>
                      </td>
                      <td>
                        <button 
                          className="action-btn delete"
                          onClick={() => handleRevoke(share.note.id, share.target!)}
                        >
                          Revoke
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {activeTab === 'history' && (
            <>
              <div className="history-filter">
                <select onChange={(e) => setHistoryFilter(e.target.value)}>
                  <option value="all">All Types</option>
                  <option value="email">Email</option>
                  <option value="google_drive">Google Drive</option>
                  <option value="onedrive">OneDrive</option>
                </select>
              </div>
            
              <table className="shared-table">
                <thead>
                  <tr>
                    <th>NOTE TITLE</th>
                    <th>SHARE TYPE</th>
                    <th>DESTINATION</th>
                    <th>DATE</th>
                  </tr>
                </thead>
                <tbody>
                {filteredHistory.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: '#999' }}>
                      No share history yet
                    </td>
                  </tr>
                ) : (
                  filteredHistory.map(item => (
                    <tr key={item.id}>
                      <td>
                        <div className="note-title-cell">
                          <span className="note-icon">📄</span>
                          <p className="note-name">{item.note.title}</p>
                        </div>
                      </td>
                      <td>
                        <span className={`share-type-badge ${item.share_type}`}>
                          {item.share_type === 'email' && '📧 Email'}
                          {item.share_type === 'google_drive' && '☁️ Google Drive'}
                          {item.share_type === 'onedrive' && '💾 OneDrive'}
                        </span>
                      </td>
                      <td className="destination-cell">
                        {item.share_type === 'email' ? (
                          item.destination
                        ) : (
                          <a href={item.destination} target="_blank" rel="noreferrer">
                            View File
                          </a>
                        )}
                      </td>
                      <td>{formatDate(item.created_at)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </>
        )}
          <div className="pagination">
            <p>Showing Showing {
              activeTab === 'withMe'
                ? sharedWithMe.length
                : activeTab === 'byMe'
                ? mySharedNotes.length
                : filteredHistory.length
            } 
              shared notes
            </p>
            <div className="page-buttons">
              <button className='next-page'>{'<'}</button>
              <button className="active">1</button>
              <button className='next-page'>{'>'}</button>
            </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default SharedNotes;