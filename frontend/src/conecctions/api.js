import axios from "axios";

export const createBook = async (book) => {
  const url = `${import.meta.env.VITE_API_URL}/books`;
  const response = await axios.post(url, book);
  return response.data;
};


export const getAllBooks = async () => {
    const url = `${import.meta.env.VITE_API_URL}/books`
    const response = await axios.get(url);
    return response.data;
}