import {
  createBrowserRouter,
  Navigate,
} from "react-router-dom";
import Layout from "./Components/Layout";
import HomePage from "../../react_trainee/frontbook/src/Components/HomePage";
import BookForm from "./BookRecommenderComponents/BookForm";
import ViewBook from './BookRecommenderComponents/ViewBook'
import LibraryForm from "./BookRecommenderComponents/LibraryForm";
import ErrorPage from "../../react_trainee/frontbook/src/Components/ErrorPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      
      { index: true, element: <Navigate to="/home" replace /> },

     
      { path: "home", element: <HomePage /> },       
      { path: "newbook", element: <BookForm /> },     
      { path: "editbook/:id", element: <BookForm /> }, 
      { path: "viewbook", element: <ViewBook /> },   
     
      {
        path: "library",
        children: [
          { path: "new", element: <LibraryForm /> }, 
        ],
      },

      
      { path: "error", element: <ErrorPage /> },
      { path: "*", element: <Navigate to="/error" replace /> },
    ],
  },
]);

export default router;
