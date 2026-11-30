import React, { useEffect, useState } from 'react';
import './SearchBarViewBook.css';

export default function SearchBar({
  value = '',
  onChange,
  placeholder = 'Search by title or author…',
  debounce = 0,
  autoFocus = false,
  className = '',
}) {
  // Local input state (decoupled from parent for debounce support)
  const [local, setLocal] = useState(value);

  // Keep local state in sync if parent value changes
  useEffect(() => {
    setLocal(value);
  }, [value]);

  // Notify parent on value change (with or without debounce)
  useEffect(() => {
    if (typeof onChange !== 'function') return;

    if (!debounce) {
      onChange(local);
      return;
    }
    const t = setTimeout(() => onChange(local), debounce);
    return () => clearTimeout(t);
  }, [local, debounce, onChange]);

  return (
    <div className={`vb-search ${className}`}>
      {/* Search icon */}
      <span className="vb-search__icon" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path
            d="M21 21l-4.2-4.2m1.2-5.3a7 7 0 11-14 0 7 7 0 0114 0z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      {/* Accessible label for screen readers */}
      <label htmlFor="book-search" className="vb-search__label">
        Search
      </label>

      {/* Search input field */}
      <input
        id="book-search"
        type="search"
        className="vb-search__input"
        placeholder={placeholder}
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        autoFocus={autoFocus}
      />

      {/* Clear button (visible only when input has value) */}
      {local && (
        <button
          type="button"
          className="vb-search__clear"
          onClick={() => setLocal('')}
          aria-label="Clear search"
          title="Clear"
        >
          ×
        </button>
      )}
    </div>
  );
}