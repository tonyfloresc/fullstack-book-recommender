import React from "react";
import { Outlet } from "react-router-dom";
import BookRecommenderNavBar from "../BookRecommenderComponents/BookRecommenderNavBar";
export default function Layout() {
  return (
    <>
      <BookRecommenderNavBar />
      <Outlet />
    </>
  );
}
