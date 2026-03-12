import { createBrowserRouter, Navigate } from "react-router-dom";

import Layout from "./Components/Layout";

import HomePage from "./Components/HomePage";

import ErrorPage from "./Components/ErrorPage";

import BookForm from "./BookRecommenderComponents/BookForm";

import ViewBook from "./BookRecommenderComponents/ViewBook";

import LibraryForm from "./BookRecommenderComponents/LibraryForm";
import Auth from "./pages/Login/Auth";

const router = createBrowserRouter([


  {
    path:'/login',
    element: <Auth/>
  },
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

        children: [{ path: "new", element: <LibraryForm /> }],

      },

      { path: "error", element: <ErrorPage /> },

      { path: "*", element: <Navigate to="/error" replace /> },

    ],

  },

]);

export default router;
 