import { createBrowserRouter, Navigate, RouterProvider } from "react-router";
import HomePage from "./Components/HomePage";
import ErrorPage from "./Components/ErrorPage";
import BookForm from "./BookRecommenderComponents/BookForm";
import BookRecommenderNavBar from "./BookRecommenderComponents/BookRecommenderNavbar";
import { Outlet } from "react-router-dom";
import ViewBook from "./BookRecommenderComponents/ViewBook";

function RootLayout() {
  return (
    <div>
      <BookRecommenderNavBar />
      <Outlet />
    </div>
  );
}
const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      { index: true, element: <Navigate to="/home" replace /> },

      {
        path: "/home",
        element: <HomePage />,
      },
      {
        path: "/newbook",
        element: <BookForm />,
      },
      {
        path: `/editbook/:id`,
        element: <BookForm />,
      },
      {
        path: "/viewbook",
        element: <ViewBook />,
      },
      {
        path: "/error",
        element: <ErrorPage />,
      },
      {
        path: "*",
        element: <Navigate to="/error" replace />,
      },
    ],
  },
]);
function App() {
  return <RouterProvider router={router} />;
}

export default App;
