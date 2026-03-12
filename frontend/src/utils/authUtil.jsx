import { jwtDecode } from "jwt-decode";

export const getRoleFromToken = () => {
  const token = localStorage.getItem("AUTH_TOKEN");
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    return decoded.role|| null; 
  } catch (error) {
    console.error("Token inválido", error);
    return null;
  }
};
