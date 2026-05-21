import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/SourcesPage.css';

function SourcesPage() {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSource, setSelectedSource] = useState(null);
  const [sourceRuns, setSourceRuns] = useState([]);

  useEffect(() => {
    fetchSources();
  }, []);

  const fetchSources = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/sources', { params: { limit: 50 } });
      setSources(response.data.results || []);
    } catch (err) {
      setError('Failed to load sources');
    } finally {
      setLoading(false);
    }
  };

  const handleSourceClick = async (sourceId) => {
    try {
      const response = await axios.get(`/api/sources/${sourceId}/runs`);
      setSourceRuns(response.data.results || []);
      setSelectedSource(sourceId);
    } catch (err) {
      setError('Failed to load source runs');
    }
  };

  return (
    <div className="sources-page">
      <h2>Data Sources</h2>
      
      {error && <div className="error-message">{error}</div>}

      <div className="sources-grid">
        {loading ? (
          <p>Loading sources...</p>
        ) : sources.length > 0 ? (
          <>
            <div className="sources-list">
              {sources.map((source) => (
                <div
                  key={source.id}
                  className={`source-card ${selectedSource === source.id ? 'selected' : ''}`}
                  onClick={() => handleSourceClick(source.id)}
                >
                  <h3>{source.display_name}</h3>
                  <p className="source-handle">{source.handle}</p>
                  <div className="source-meta">
                    <span>Type: {source.source_type}</span>
                    <span>Authority: {source.authority_level}</span>
                    <span>Access: {source.access_method}</span>
                  </div>
                  {source.domain && <p className="source-domain">{source.domain}</p>}
                </div>
              ))}
            </div>

            {selectedSource && (
              <div className="runs-details">
                <h3>Recent Runs</h3>
                {sourceRuns.length > 0 ? (
                  <div className="runs-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Type</th>
                          <th>Workflow</th>
                          <th>Status</th>
                          <th>Started</th>
                          <th>Finished</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sourceRuns.map((run) => (
                          <tr key={run.id} className={`status-${run.status}`}>
                            <td>{run.run_type}</td>
                            <td>{run.workflow_name}</td>
                            <td><span className={`status-badge ${run.status}`}>{run.status}</span></td>
                            <td>{new Date(run.started_at).toLocaleDateString()}</td>
                            <td>{run.finished_at ? new Date(run.finished_at).toLocaleDateString() : 'In progress'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p>No runs for this source</p>
                )}
              </div>
            )}
          </>
        ) : (
          <p>No sources available</p>
        )}
      </div>
    </div>
  );
}

export default SourcesPage;
