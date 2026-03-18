import React from "react";
import { Outlet } from "react-router-dom";
import BookRecommenderNavBar from "../BookRecommenderComponents/BookRecommenderNavbar.jsx";
export default function Layout() {
  return (
    <>
      <BookRecommenderNavBar />
      <Outlet />
    </>
  );
}
