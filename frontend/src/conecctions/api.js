import axios from "axios";


export const createBook = async (data) => {
 const api = `${ import.meta.env.VITE_API_URL}/books`
  const formData = new FormData();
  formData.append("title", data.title);
  formData.append("author", data.author);
  formData.append("publishedDate", data.date);
  formData.append("genre", data.genre);
  formData.append("description", data.description);
  formData.append("coverImage", data.image[0]); 

  
  const response = await axios.post(api, formData);
  return response.data;
};

export const getAllBooks = async () => {
  const url = `${import.meta.env.VITE_API_URL}/books`;
  const response = await axios.get(url);
  return response.data;
};

export const deleteBook = async (id) => {
  const url = `${import.meta.env.VITE_API_URL}/books/${id}`;
  const response = await axios.delete(url);
  return response.data;
};

