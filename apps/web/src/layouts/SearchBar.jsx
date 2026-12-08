import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/SearchBar.css";

/**
 * Search bar: the search icon is always on the LEFT (desktop + mobile).
 * Location: src/components/layout/SearchBar.jsx
 */
export default function SearchBar({ placeholder = "Search exams, tests, topics...", onSearch }) {
  const [value, setValue] = useState("");
  const navigate = useNavigate();

  const submit = (e) => {
    e.preventDefault();
    const q = value.trim();
    if (!q) return;
    if (onSearch) onSearch(q);
    else navigate(`/student/mock-tests?search=${encodeURIComponent(q)}`);
  };

  return (
    <form className="app-search" role="search" onSubmit={submit}>
      <button type="submit" className="app-search-icon" aria-label="Search">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <line x1="16.5" y1="16.5" x2="21" y2="21" />
        </svg>
      </button>

      <input
        type="search"
        className="app-search-input"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label="Search exams, tests, topics"
      />
    </form>
  );
}