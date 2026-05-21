# TruthEngine360 - Full-Stack Web Application

A complete web platform for managing, searching, and accessing evidence from the TruthEngine360 database.

## Architecture

- **Backend**: Node.js + Express.js API
- **Frontend**: React 18 SPA
- **Database**: PostgreSQL with pgvector + full-text search
- **Features**: Full-text search, vector similarity search, source management, statistics dashboard

## Project Structure

```
writing/
├── backend/
│   ├── index.js              # Express API server
│   ├── package.json          # Node.js dependencies
│   └── .env.example          # Environment template
├── frontend/
│   ├── src/
│   │   ├── App.js            # Main React component
│   │   ├── pages/            # Page components
│   │   ├── styles/           # CSS modules
│   │   └── index.js          # React entry point
│   ├── public/
│   │   └── index.html        # HTML template
│   └── package.json          # React dependencies
├── docs/
│   └── API.md                # API documentation
└── README.md                 # This file
```

## Prerequisites

- Node.js 18+
- npm or yarn
- PostgreSQL 14+ with pgvector extension
- The TruthEngine360 database with schema DDL applied

## Quick Start

### 1. Setup Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm start
```

The backend will run on `http://localhost:3000`.

### 2. Setup Frontend

```bash
cd frontend
npm install
npm start
```

The frontend will open in your browser at `http://localhost:3000` (or next available port).

## API Endpoints

### Search
- `GET /api/evidence/search?query=<text>&limit=20` - Full-text search
- `POST /api/evidence/similarity` - Vector similarity search

### Sources
- `GET /api/sources?limit=50&offset=0` - List all sources
- `GET /api/sources/:id` - Get source details
- `GET /api/sources/:id/runs?limit=20&offset=0` - Get source ingestion runs

### Statistics
- `GET /api/statistics` - Platform-wide statistics

### Health
- `GET /api/health` - API health check

## Database Schema

The application uses three core tables from TruthEngine360:

- **sources**: Registry of ingestable data sources
- **runs**: Ingestion, extraction, and enrichment operations
- **evidence_ledger**: Immutable evidence records with full-text and vector indexes

See the [TruthEngine360 Database Expansion Note](../TruthEngine360_Database_Expansion_Note.md) for details.

## Features

### Dashboard
- Real-time statistics on sources, evidence, and ingestion runs
- Success rate metrics and system health

### Search
- Full-text search with ranking
- Configurable result limits
- Metadata extraction and display

### Sources
- Browse all configured data sources
- View source details and metadata
- See recent ingestion runs with status

## Development

### Running Tests

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

### Building for Production

```bash
# Frontend
cd frontend
npm run build

# Backend is already production-ready
```

## Docker (Optional)

Create a `Dockerfile` in the backend directory:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:

```bash
docker build -t truthengine360-api .
docker run -e DATABASE_URL=postgresql://... -p 3000:3000 truthengine360-api
```

## Configuration

### Backend `.env`

```
DATABASE_URL=postgresql://user:password@localhost:5432/truthengine360
PORT=3000
NODE_ENV=development
JWT_SECRET=your-jwt-secret-key-here
```

### Frontend `.env` (if needed)

```
REACT_APP_API_URL=http://localhost:3000/api
```

## Performance Tuning

1. **Full-Text Search**: Indexed with GIN on `ts_content`
2. **Vector Search**: Use pgvector ivfflat indexes for large datasets
3. **Database Connections**: Configured with connection pooling
4. **Caching**: Consider adding Redis for frequently accessed queries

## Troubleshooting

### API Not Connecting
- Check `DATABASE_URL` in `.env`
- Verify PostgreSQL is running
- Check port 3000 is not in use

### Search Not Working
- Ensure `ts_content` column exists and is populated
- Run the trigger to update full-text vectors
- Check database logs

### Frontend Blank Page
- Check browser console for errors
- Verify API is accessible at configured URL
- Clear browser cache and reload

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Push to branch
5. Create a pull request

## License

MIT

## Support

For issues or questions about TruthEngine360, see the [Database Expansion Note](../TruthEngine360_Database_Expansion_Note.md).
