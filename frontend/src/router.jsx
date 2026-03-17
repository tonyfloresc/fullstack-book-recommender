import { createBrowserRouter, Navigate } from "react-router-dom";
import Layout from "./Components/Layout";
import HomePage from "./Components/HomePage";
import ErrorPage from "./Components/ErrorPage";
import ViewBook from "./BookRecommenderComponents/ViewBook"
import BookForm from "./BookRecommenderComponents/BookForm";
import LibraryForm from "./BookRecommenderComponents/LibraryForm";
import Auth from "./pages/Login/Auth";
import ProtectedRoute from "./utils/ProtectedRoute"; 
import ViewAll from "./BookRecommenderComponents/ViewAll";
import ProtectedRoute from "./utils/ProtectedRoute";
import LibrariesPage from "./BookRecommenderComponents/LibrariesPage";
import LibrariesTable from "./BookRecommenderComponents/LibraryTable"; 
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
        element: <ProtectedRoute allowedRoles={["USER", "ADMIN"]} />, 
        children: [
          { index: true, element: <Navigate to="/home" replace /> },
          { path: "home", element: <HomePage /> },
               {path:"viewall", element: <ViewAll/>},
          
          {
            element: <ProtectedRoute allowedRoles={["ADMIN"]} />, 
            children: [
              { path: "viewbook", element: <ViewBook /> },
              { path: "newbook", element: <BookForm /> },
              { path: "editbook/:id", element: <BookForm /> },
              {
                  path: 'library',
                  element: <LibrariesPage />,          // padre con <Outlet/>
                  children: [
                    { index: true, element: <LibrariesTable /> },  // /library
                    { path: 'new', element: <LibraryForm /> },     // /library/new
                    { path: 'edit/:id', element: <LibraryForm /> } // /library/edit/123
                  ]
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
