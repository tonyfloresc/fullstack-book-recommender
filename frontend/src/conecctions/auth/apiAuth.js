import axios from "axios"


export const createAccount = async (data) => {
    const url = `${import.meta.env.VITE_API_URL}/auth/register`
    const response = await axios.post(url,data)
    return response;
}

export const loginUser = async (data) => {
    const url = `${import.meta.env.VITE_API_URL}/auth/login`
    const response = await axios.post(url,data)
    return response;
}