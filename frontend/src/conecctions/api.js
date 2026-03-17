import axios from "axios";

const getToken = () => localStorage.getItem("AUTH_TOKEN");

export const createBook = async (data) => {
  const api = `${import.meta.env.VITE_API_URL}/books`;
  const formData = new FormData();
  formData.append("title", data.title);
  formData.append("author", data.author);
  formData.append("publishedDate", data.date);
  formData.append("genre", data.genre);
  formData.append("description", data.description);
  formData.append("coverImage", data.image[0]);

  const response = await axios.post(api, data, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  return response.data;
};

export const getAllBooks = async () => {
  const url = `${import.meta.env.VITE_API_URL}/books`;
  const response = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  return response.data;
};

export const deleteBook = async (id) => {
  const url = `${import.meta.env.VITE_API_URL}/books/${id}`;
  const response = await axios.delete(url, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  return response.data;
};

export const createLibrary = async (data) => {
  const url = `${import.meta.env.VITE_API_URL}/libraries`;
  const response = await axios.post(url, data, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  return response.data;
};
export const getLibraryById = async (id) => {
  const url = `${import.meta.env.VITE_API_URL}/libraries/${id}`;
  const response = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  return response.data;
};
export const updateLibrary = async (id, data) => {
  const url = `${import.meta.env.VITE_API_URL}/libraries/${id}`;
  const response = await axios.put(url, data, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  return response.data;
};
export const getAllLibraries = async () => {
  const url = `${import.meta.env.VITE_API_URL}/libraries`;
  const response = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  return response.data;
};
export const deleteLibrary = async (id) => {
  const url = `${import.meta.env.VITE_API_URL}/libraries/${id}`;
  const response = await axios.delete(url, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  return response.data;
};

export const addLike = async (bookId, userId) => {
  const url = `${import.meta.env.VITE_API_URL}/books/likes/${bookId}/${userId}`;
  const response = await axios.post(
    url,
    {},
    {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    },
  );
  return response.data;
};

export const removeLike = async (bookId, userId) => {
  const url = `${import.meta.env.VITE_API_URL}/books/likes/${bookId}/${userId}`;
  const response = await axios.delete(url, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  return response.data;
};

export const getMostLikedBooks = async () => {
  const url = `${import.meta.env.VITE_API_URL}/books/most-liked`;
  const response = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  return response.data;
};

export const getRecentBooksLimited = async () => {
  const url = `${import.meta.env.VITE_API_URL}/books/recent-limited`;
  const response = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  return response.data;
};

export const getBookLikes = async () => {
  const url = `${import.meta.env.VITE_API_URL}/books/me/likes`;
  const response = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
  return response.data;
};
