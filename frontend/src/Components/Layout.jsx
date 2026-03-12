

import React from 'react'
import BookRecommenderNavBar from '../BookRecommenderComponents/BookRecommenderNavbar'
import { Outlet } from 'react-router'

export default function Layout() {
  return (
    <div>
        <BookRecommenderNavBar/>
        <Outlet/>
    </div>
  )
}
