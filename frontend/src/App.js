import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import SearchPage from './pages/SearchPage';
import SourcesPage from './pages/SourcesPage';
import DashboardPage from './pages/DashboardPage';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [apiHealth, setApiHealth] = useState(null);

  useEffect(() => {
    // Check API health on mount
    axios.get('/api/health')
      .then(res => setApiHealth(res.data.status))
      .catch(err => {
        console.error('API health check failed:', err);
        setApiHealth('error');
      });
  }, []);

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <h1>TruthEngine360</h1>
          <p className="subtitle">Evidence Management & Search Platform</p>
        </div>
        <div className="header-status">
          <span className={`status-indicator ${apiHealth === 'ok' ? 'healthy' : 'unhealthy'}`}></span>
          <span className="status-text">{apiHealth === 'ok' ? 'API Connected' : 'API Offline'}</span>
        </div>
      </header>

      <nav className="app-nav">
        <button 
          className={`nav-button ${currentPage === 'dashboard' ? 'active' : ''}`}
          onClick={() => setCurrentPage('dashboard')}
        >
          📊 Dashboard
        </button>
        <button 
          className={`nav-button ${currentPage === 'search' ? 'active' : ''}`}
          onClick={() => setCurrentPage('search')}
        >
          🔍 Search
        </button>
        <button 
          className={`nav-button ${currentPage === 'sources' ? 'active' : ''}`}
          onClick={() => setCurrentPage('sources')}
        >
          📚 Sources
        </button>
      </nav>

      <main className="app-main">
        {currentPage === 'dashboard' && <DashboardPage />}
        {currentPage === 'search' && <SearchPage />}
        {currentPage === 'sources' && <SourcesPage />}
      </main>

      <footer className="app-footer">
        <p>&copy; 2026 TruthEngine360 | Evidence Platform</p>
      </footer>
    </div>
  );
}

export default App;
