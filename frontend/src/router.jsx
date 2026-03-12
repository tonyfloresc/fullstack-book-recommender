import { createBrowserRouter, Navigate } from "react-router-dom";
import Layout from "./Components/Layout";
import HomePage from "./Components/HomePage";
import ErrorPage from "./Components/ErrorPage";
import BookForm from "./BookRecommenderComponents/BookForm";
import LibraryForm from "./BookRecommenderComponents/LibraryForm";
import Auth from "./pages/Login/Auth";
import ProtectedRoute from "./utils/ProtectedRoute"; 
const router = createBrowserRouter([
  {
    path: "/login",
    element: <Auth />,
  },
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        element: <ProtectedRoute allowedRoles={["USER", "ADMIN"]} />, // <--- Protege todo lo de abajo
        children: [
          { index: true, element: <Navigate to="/home" replace /> },
          { path: "home", element: <HomePage /> },
          
          // Rutas que quizás solo quieres para ADMIN
          {
            element: <ProtectedRoute allowedRoles={["ADMIN"]} />, 
            children: [
              { path: "newbook", element: <BookForm /> },
              { path: "editbook/:id", element: <BookForm /> },
              {
                path: "library",
                children: [{ path: "new", element: <LibraryForm /> }],
              },
            ],
          },

          { path: "error", element: <ErrorPage /> },
          { path: "*", element: <Navigate to="/error" replace /> },
        ],
      },
    ],
  },
]);

export default router;
