// src/pages/LibrariesLayout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import './LibrariesPage.css';

export default function LibrariesLayout() {
  return (
    <>
      <main className="page-shell">
        <section className="glass-window">
          <header className="glass-window__header">
            <div className="glass-window__title">
              <h1>Libraries</h1>
              <p>Manage your libraries and search by name</p>
            </div>
          </header>
          <div className="glass-window__content">
            <Outlet />
          </div>
        </section>
      </main>
    </>
  );
}