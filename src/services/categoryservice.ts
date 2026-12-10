import fetchclient from '../utils/fetchclient';

export const GetCategories = async () => {
  const data = await fetchclient('/api/notes/categories/', { method: 'GET' });
  return Array.isArray(data) ? data : data.results || [];
};

export const CreateCategory = async (data: {
  name: string;
  description?: string;
}) => {
  return await fetchclient('/api/notes/categories/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};
 
export const UpdateCategory = async (id: number, data: {
  name?: string;
  description?: string;
}) => {
  return await fetchclient(`/api/notes/categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
};

export const DeleteCategory = async (id: number) => {
  return await fetchclient(`/api/notes/categories/${id}/`, { method: 'DELETE' });
};