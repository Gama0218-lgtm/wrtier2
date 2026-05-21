import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/SearchPage.css';

function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [limit, setLimit] = useState(20);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const response = await axios.get('/api/evidence/search', {
        params: { query, limit }
      });
      setResults(response.data.results || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Search failed');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-page">
      <div className="search-container">
        <h2>Search Evidence</h2>
        
        <form className="search-form" onSubmit={handleSearch}>
          <input
            type="text"
            className="search-input"
            placeholder="Enter search terms..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="search-button" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
          <select 
            className="limit-select"
            value={limit}
            onChange={(e) => setLimit(parseInt(e.target.value))}
          >
            <option value={10}>10 results</option>
            <option value={20}>20 results</option>
            <option value={50}>50 results</option>
            <option value={100}>100 results</option>
          </select>
        </form>

        {error && <div className="error-message">{error}</div>}

        <div className="results-container">
          {results.length > 0 ? (
            <>
              <p className="results-count">Found {results.length} results</p>
              <div className="results-list">
                {results.map((result) => (
                  <div key={result.id} className="result-item">
                    <div className="result-header">
                      <h3 className="result-title">{result.document_id || 'Untitled'}</h3>
                      <span className="result-rank">Rank: {(result.rank || 0).toFixed(2)}</span>
                    </div>
                    <p className="result-content">{result.content?.substring(0, 300)}...</p>
                    {result.metadata && (
                      <div className="result-metadata">
                        {result.metadata.author && <span>Author: {result.metadata.author}</span>}
                        {result.metadata.date && <span>Date: {result.metadata.date}</span>}
                        {result.metadata.lang && <span>Language: {result.metadata.lang}</span>}
                      </div>
                    )}
                    <div className="result-footer">
                      <small>Chunk: {result.chunk_id || 'N/A'}</small>
                      <small>Created: {new Date(result.created_at).toLocaleDateString()}</small>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            !loading && query && <p className="no-results">No results found for "{query}"</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default SearchPage;
