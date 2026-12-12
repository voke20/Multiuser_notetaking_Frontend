import fetchclient from "../utils/fetchclient";
import useAuthStore from "../store/authstore";
import type { PaginatedResponse, NoteData } from "../Type/type";

export const GetNotes = async(page: number = 1, category?: number) : Promise<PaginatedResponse<NoteData>> => {
  let url = `/api/notes/?page=${page}`;
  if (category) url += `&category=${category}`;
    return await fetchclient(url, {method: 'GET'});
}; 

export const GetNoteById = async(id: number) => {
    return await fetchclient(`/api/notes/${id}`, {method: 'GET'});
};
 
export const CreateNote = async( data: {
    title: string;
    content: string;
    content_type: string;
    category?: number;
    is_pinned: boolean;
}) => {
    return await fetchclient(`/api/notes/`, {
        method: 'POST',
        body: JSON.stringify(data),
    });
};

export const UpdateNote = async(noteId: number, data: {
    title?: string;
    content?: string;
    content_type?: string;
    category?: number;
    is_pinned?: boolean;
}) => {
    return await fetchclient(`/api/notes/${noteId}/`, {
        method: 'PATCH',
        body: JSON.stringify(data),
    });
};

export const DeleteNote = async (id: number) => {
  return await fetchclient(`/api/notes/${id}/`, { method: 'DELETE' });
};

export const SendNoteEmail = async (id: number, data: {
  recipient_email: string;
  include_attachments?: boolean;
}) => {
  return await fetchclient(`/api/notes/${id}/send-email/`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export const UploadFile = async (noteId: number, file: File, fileType: string) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('file_type', fileType);

  const { accessToken } = useAuthStore.getState();

  const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'https://notetaking-omega.vercel.app').replace(/\/$/, '');
  const response = await fetch(`${apiBaseUrl}/api/notes/${noteId}/uploads/`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      // No Content-Type - browser sets it automatically for FormData
    },
    body: formData,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : {};

  if (!response.ok) {
    throw new Error(data.message || 'Upload failed');
  }

  return data;
};

export const GetNoteUploads = async (noteId: number) => {
  return await fetchclient(`/api/notes/${noteId}/uploads/`, { method: 'GET' });
};

export const ShareNote = async (noteId: number, targetId: number) => {
  return await fetchclient(`/api/notes/${noteId}/share/`, {
    method: 'POST',
    body: JSON.stringify({ target: targetId }),
  });
};

export const GetSharedWithMe = async () => {
  console.log("Calling shared services")
  return await fetchclient('/api/notes/shared/', { method: 'GET' });
};

export const GetMySharedNotes = async () => {
  console.log("Calling shared services")
  return await fetchclient('/api/notes/myshared/', { method: 'GET' });
};

export const RevokeShare = async (noteId: number, targetId: number) => {
  return await fetchclient(`/api/notes/${noteId}/share/${targetId}/`, { 
    method: 'DELETE' 
  });
};

export const GetPinnedNotes = async (): Promise<PaginatedResponse<NoteData>> => {
  return await fetchclient (`/api/notes/?is_pinned=true`, {method: 'GET'});
};

export const RateNote = async (noteId: number, rating: number) => {
  return await fetchclient(`/api/notes/${noteId}/rate/`, {
    method: 'POST',
    body: JSON.stringify({ rating }),
  });   
}

export const GetNoteRatings = async (noteId: number) => {
  return await fetchclient(`/api/notes/${noteId}/rate/`, { method: 'GET' });
}

export const DownloadNote = async (id: number) => {
  const { accessToken } = useAuthStore.getState();
  
  const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'https://notetaking-omega.vercel.app').replace(/\/$/, '');
  const response = await fetch(`${apiBaseUrl}/api/notes/${id}/download/`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `note-${id}.pdf`;
  a.click();
  window.URL.revokeObjectURL(url);
};

export const GetSharedHistory = async () => {
  console.log("Calling shared services")
  return await fetchclient('/api/notes/shared-history/', { method: 'GET' });
};