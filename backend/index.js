require('dotenv').config();
const express = require('express');
const cors = require('cors');
require('express-async-errors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// Database connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Search evidence ledger with full-text search
app.get('/api/evidence/search', async (req, res) => {
  const { query, limit = 20, offset = 0 } = req.query;
  
  if (!query) {
    return res.status(400).json({ error: 'Query parameter required' });
  }

  const sqlQuery = `
    SELECT 
      id, 
      source_id, 
      document_id, 
      chunk_id, 
      content,
      metadata,
      provenance,
      created_at,
      ts_rank(ts_content, plainto_tsquery('english', $1)) AS rank
    FROM evidence_ledger
    WHERE ts_content @@ plainto_tsquery('english', $1)
    ORDER BY rank DESC, created_at DESC
    LIMIT $2 OFFSET $3;
  `;

  try {
    const result = await pool.query(sqlQuery, [query, limit, offset]);
    res.json({ results: result.rows, total: result.rowCount });
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Vector similarity search
app.post('/api/evidence/similarity', async (req, res) => {
  const { vector, limit = 10 } = req.body;

  if (!vector || !Array.isArray(vector)) {
    return res.status(400).json({ error: 'Vector array required' });
  }

  const sqlQuery = `
    SELECT 
      id,
      source_id,
      document_id,
      chunk_id,
      content,
      metadata,
      created_at,
      (content_vector <-> $1::vector) AS distance
    FROM evidence_ledger
    WHERE content_vector IS NOT NULL
    ORDER BY distance
    LIMIT $2;
  `;

  try {
    const result = await pool.query(sqlQuery, [JSON.stringify(vector), limit]);
    res.json({ results: result.rows });
  } catch (err) {
    console.error('Similarity search error:', err);
    res.status(500).json({ error: 'Similarity search failed' });
  }
});

// List sources
app.get('/api/sources', async (req, res) => {
  const { limit = 50, offset = 0 } = req.query;

  const sqlQuery = `
    SELECT 
      id,
      handle,
      display_name,
      source_type,
      domain,
      authority_level,
      access_method,
      refresh_cadence,
      created_at,
      updated_at
    FROM sources
    ORDER BY created_at DESC
    LIMIT $1 OFFSET $2;
  `;

  try {
    const result = await pool.query(sqlQuery, [limit, offset]);
    const countResult = await pool.query('SELECT COUNT(*) FROM sources');
    res.json({ 
      results: result.rows, 
      total: parseInt(countResult.rows[0].count, 10) 
    });
  } catch (err) {
    console.error('Sources error:', err);
    res.status(500).json({ error: 'Failed to fetch sources' });
  }
});

// Get source details with run history
app.get('/api/sources/:id', async (req, res) => {
  const { id } = req.params;

  const sqlQuery = `
    SELECT 
      s.id,
      s.handle,
      s.display_name,
      s.source_type,
      s.domain,
      s.authority_level,
      s.access_method,
      s.refresh_cadence,
      s.licensing_constraints,
      s.created_at,
      s.updated_at,
      COUNT(r.id) FILTER (WHERE r.status = 'success') AS successful_runs,
      COUNT(r.id) FILTER (WHERE r.status = 'failed') AS failed_runs,
      COUNT(e.id) AS evidence_count
    FROM sources s
    LEFT JOIN runs r ON s.id = r.source_id
    LEFT JOIN evidence_ledger e ON s.id = e.source_id
    WHERE s.id = $1
    GROUP BY s.id;
  `;

  try {
    const result = await pool.query(sqlQuery, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Source not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Source details error:', err);
    res.status(500).json({ error: 'Failed to fetch source' });
  }
});

// List runs for a source
app.get('/api/sources/:id/runs', async (req, res) => {
  const { id } = req.params;
  const { limit = 20, offset = 0 } = req.query;

  const sqlQuery = `
    SELECT 
      id,
      source_id,
      run_type,
      workflow_name,
      workflow_version,
      status,
      started_at,
      finished_at,
      notes
    FROM runs
    WHERE source_id = $1
    ORDER BY started_at DESC
    LIMIT $2 OFFSET $3;
  `;

  try {
    const result = await pool.query(sqlQuery, [id, limit, offset]);
    res.json({ results: result.rows, total: result.rowCount });
  } catch (err) {
    console.error('Runs error:', err);
    res.status(500).json({ error: 'Failed to fetch runs' });
  }
});

// Aggregated statistics
app.get('/api/statistics', async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM sources) AS total_sources,
        (SELECT COUNT(*) FROM runs WHERE status = 'success') AS successful_runs,
        (SELECT COUNT(*) FROM runs WHERE status = 'failed') AS failed_runs,
        (SELECT COUNT(*) FROM evidence_ledger) AS total_evidence,
        (SELECT COUNT(DISTINCT document_id) FROM evidence_ledger) AS unique_documents
    `);
    res.json(stats.rows[0]);
  } catch (err) {
    console.error('Statistics error:', err);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`TruthEngine360 API listening on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

process.on('SIGINT', () => {
  pool.end(() => {
    console.log('Database pool closed');
    process.exit(0);
  });
});
