# TruthEngine360 API Reference

## Base URL

```
http://localhost:3000/api
```

## Authentication

Currently, the API does not require authentication. Future versions will support JWT-based auth.

## Response Format

All responses are JSON. Successful responses return status 200, errors return appropriate HTTP status codes.

### Success Response
```json
{
  "results": [...],
  "total": 42
}
```

### Error Response
```json
{
  "error": "Error description"
}
```

## Endpoints

### Health Check

**GET** `/health`

Returns API status and timestamp.

```json
{
  "status": "ok",
  "timestamp": "2026-05-21T10:30:00.000Z"
}
```

### Search Evidence

**GET** `/evidence/search`

Full-text search across the evidence ledger.

**Query Parameters:**
- `query` (required): Search terms
- `limit` (optional, default: 20): Max results to return
- `offset` (optional, default: 0): Pagination offset

**Example:**
```
GET /evidence/search?query=veteran%20records&limit=50
```

**Response:**
```json
{
  "results": [
    {
      "id": "uuid",
      "source_id": "uuid",
      "document_id": "DOC-001",
      "chunk_id": "CHUNK-1",
      "content": "Full text of evidence...",
      "metadata": {
        "author": "Name",
        "date": "2020-01-01",
        "lang": "en"
      },
      "provenance": {...},
      "created_at": "2026-05-21T10:00:00.000Z",
      "rank": 0.45
    }
  ],
  "total": 1
}
```

### Vector Similarity Search

**POST** `/evidence/similarity`

Find semantically similar evidence using vector embeddings.

**Request Body:**
```json
{
  "vector": [0.1, 0.2, 0.3, ...],
  "limit": 10
}
```

**Response:**
```json
{
  "results": [
    {
      "id": "uuid",
      "source_id": "uuid",
      "document_id": "DOC-001",
      "content": "...",
      "created_at": "2026-05-21T10:00:00.000Z",
      "distance": 0.05
    }
  ]
}
```

### List Sources

**GET** `/sources`

List all configured data sources.

**Query Parameters:**
- `limit` (optional, default: 50): Max sources to return
- `offset` (optional, default: 0): Pagination offset

**Response:**
```json
{
  "results": [
    {
      "id": "uuid",
      "handle": "nara-catalog",
      "display_name": "National Archives Catalog",
      "source_type": "api",
      "domain": "archives.gov",
      "authority_level": "official",
      "access_method": "API_KEY",
      "refresh_cadence": "P1W",
      "created_at": "2026-01-01T00:00:00.000Z",
      "updated_at": "2026-05-21T00:00:00.000Z"
    }
  ],
  "total": 42
}
```

### Get Source Details

**GET** `/sources/:id`

Get details and statistics for a specific source.

**Response:**
```json
{
  "id": "uuid",
  "handle": "nara-catalog",
  "display_name": "National Archives Catalog",
  "source_type": "api",
  "domain": "archives.gov",
  "authority_level": "official",
  "access_method": "API_KEY",
  "refresh_cadence": "P1W",
  "licensing_constraints": {...},
  "created_at": "2026-01-01T00:00:00.000Z",
  "updated_at": "2026-05-21T00:00:00.000Z",
  "successful_runs": 52,
  "failed_runs": 3,
  "evidence_count": 15420
}
```

### List Source Runs

**GET** `/sources/:id/runs`

Get ingestion/extraction runs for a specific source.

**Query Parameters:**
- `limit` (optional, default: 20): Max runs to return
- `offset` (optional, default: 0): Pagination offset

**Response:**
```json
{
  "results": [
    {
      "id": "uuid",
      "source_id": "uuid",
      "run_type": "crawl",
      "workflow_name": "nara-weekly-sync",
      "workflow_version": "1.2.0",
      "status": "success",
      "started_at": "2026-05-21T00:00:00.000Z",
      "finished_at": "2026-05-21T02:30:00.000Z",
      "notes": "Crawled 500 new documents"
    }
  ],
  "total": 55
}
```

### Statistics

**GET** `/statistics`

Get platform-wide statistics.

**Response:**
```json
{
  "total_sources": 42,
  "successful_runs": 520,
  "failed_runs": 15,
  "total_evidence": 125430,
  "unique_documents": 8950
}
```

## Error Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 400 | Bad request (missing required params) |
| 404 | Not found |
| 500 | Server error |

## Rate Limiting

Not currently implemented. Subject to change.

## Pagination

Use `limit` and `offset` parameters together:

```
GET /sources?limit=20&offset=0    # First page
GET /sources?limit=20&offset=20   # Second page
GET /sources?limit=20&offset=40   # Third page
```

## Full-Text Search Operators

The search endpoint uses PostgreSQL's plainto_tsquery, which supports:

- Single words: `veteran`
- Multiple words: `veteran records`
- Prefix search: Use PostgreSQL `tsquery` directly in advanced queries

## Examples

### Search for military records
```bash
curl "http://localhost:3000/api/evidence/search?query=military%20discharge&limit=50"
```

### Get statistics
```bash
curl "http://localhost:3000/api/statistics"
```

### List first 10 sources
```bash
curl "http://localhost:3000/api/sources?limit=10"
```

### Get runs for a specific source
```bash
curl "http://localhost:3000/api/sources/[SOURCE_ID]/runs?limit=20"
```

## Notes

- All timestamps are in UTC ISO 8601 format
- `distance` in vector search is L2 (Euclidean) distance; lower values indicate greater similarity
- `rank` in full-text search is normalized; higher values indicate better matches
