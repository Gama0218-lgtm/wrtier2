import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/DashboardPage.css';

function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      const response = await axios.get('/api/statistics');
      setStats(response.data);
    } catch (err) {
      setError('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-page">
      <h2>Dashboard</h2>
      
      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <p>Loading statistics...</p>
      ) : stats ? (
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Sources</h3>
            <p className="stat-value">{stats.total_sources}</p>
            <p className="stat-label">Data sources configured</p>
          </div>
          
          <div className="stat-card">
            <h3>Total Evidence</h3>
            <p className="stat-value">{stats.total_evidence}</p>
            <p className="stat-label">Documents and chunks indexed</p>
          </div>

          <div className="stat-card">
            <h3>Unique Documents</h3>
            <p className="stat-value">{stats.unique_documents}</p>
            <p className="stat-label">Distinct source documents</p>
          </div>

          <div className="stat-card">
            <h3>Successful Runs</h3>
            <p className="stat-value">{stats.successful_runs}</p>
            <p className="stat-label">Completed ingestion runs</p>
          </div>

          <div className="stat-card">
            <h3>Failed Runs</h3>
            <p className="stat-value">{stats.failed_runs}</p>
            <p className="stat-label">Runs that encountered errors</p>
          </div>

          <div className="stat-card highlight">
            <h3>Success Rate</h3>
            <p className="stat-value">
              {stats.successful_runs + stats.failed_runs > 0
                ? ((stats.successful_runs / (stats.successful_runs + stats.failed_runs)) * 100).toFixed(1)
                : 0}%
            </p>
            <p className="stat-label">Ingestion success ratio</p>
          </div>
        </div>
      ) : (
        <p>No statistics available</p>
      )}

      <section className="dashboard-info">
        <h3>Quick Start</h3>
        <ul>
          <li>Use the <strong>Search</strong> tab to find evidence by text content</li>
          <li>Browse <strong>Sources</strong> to view all configured data sources and ingestion runs</li>
          <li>Check the <strong>Dashboard</strong> for overall system statistics</li>
        </ul>
      </section>
    </div>
  );
}

export default DashboardPage;
