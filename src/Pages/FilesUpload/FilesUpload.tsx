import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../Components/Layout/Layout';
import { GetNotes, GetNoteUploads } from '../../services/noteservices';
import type { NoteData } from '../../Type/type';
import './FilesUpload.css';

interface FileData {
  id: number;
  file: string;
  file_type: string;
  uploaded_at: string;
  note: number;
}

const Files: React.FC = () => {
  const [allFiles, setAllFiles] = useState<FileData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notes, setNotes] = useState<NoteData[]>([]);

  useEffect(() => {
    const fetchAllFiles = async () => {
      try {
        setLoading(true);
        const notesData = await GetNotes();
        setNotes(notesData.results);  // ← store notes
        
        const filesPromises = notesData.results.map((note: NoteData) => 
        GetNoteUploads(note.id).catch(() => [])
        );
        const filesArrays = await Promise.all(filesPromises);
        const combined = filesArrays.flat();
        setAllFiles(combined);
        } catch (err: any) {
        setError(err.message || 'Failed to fetch files');
        } finally {
        setLoading(false);
        }
    };

      void fetchAllFiles();
      }, []);

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('image')) return '🖼️';
    if (fileType.includes('pdf')) return '📄';
    if (fileType.includes('text')) return '📝';
    return '📎';
  };

  const getFileName = (fileUrl: string) => {
    return fileUrl.split('/').pop() || 'Unknown file';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getNoteName = (noteId: number) => {
    const note = notes.find(n => n.id === noteId);
    return note?.title || 'Unknown Note';
    };

  return (
    <DashboardLayout>
      <div className="files-page">

        <div className="files-header">
          <div>
            <h1>Files & Attachments</h1>
            <p>All files uploaded across your notes.</p>
          </div>
        </div>

        {error && <p className="error-message">{error}</p>}

        <div className="files-table-container">
          {loading ? (
            <p className="loading">Loading files...</p>
          ) : allFiles.length === 0 ? (
            <div className="empty-state">
              <p>📎 No files uploaded yet.</p>
              <p>Go to a note and upload a file!</p>
            </div>
          ) : (
            <table className="files-table">
              <thead>
                <tr>
                  <th>FILE</th>
                  <th>NOTE</th>
                  <th>TYPE</th>
                  <th>UPLOADED</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {allFiles.map(file => {
                    console.log ('File_Url:', file.file);
                    return (
                  <tr key={file.id}>
                    <td>
                      <div className="file-name-cell">
                        <span className="file-icon">{getFileIcon(file.file_type)}</span>
                        <span>{getFileName(file.file)}</span>
                      </div>
                    </td>
                    <td>
                      <span className="file-type-badge">{file.file_type}</span>
                    </td>
                    <td>{getNoteName(file.note)}</td> 
                    <td>{formatDate(file.uploaded_at)}</td>
                    <td>
                      <a
                        href={`http://localhost:8000${file.file}`}
                        target="_blank"
                        rel="noreferrer"
                        className="view-file-btn"
                      >
                        View
                      </a>
                    </td>
                  </tr>
                )})} 
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Files;