// utils/authUtil.js
import { jwtDecode } from "jwt-decode";

export const getRoleFromToken = () => {
  const token = localStorage.getItem("AUTH_TOKEN");
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    const roleRaw = decoded?.role ?? null;
    if (!roleRaw) return null;
    return String(roleRaw).trim().toUpperCase(); 
  } catch (error) {
    console.error("Token inválido", error);
    return null;
  }
};