# Backend (MongoDB)

This backend is a minimal Express server that stores portfolios and markets in MongoDB.

Required environment variables (use `.env` or set in your environment):

- MONGODB_URI - MongoDB connection string (default: mongodb://127.0.0.1:27017/fyntra)
- JWT_SECRET  - Secret used to sign JWT tokens

Scripts:

- `npm run dev` - start server with nodemon
- `node seed-markets.js` - seed sample market documents into MongoDB

API highlights:

- GET /api/ping
- GET /api/markets
- POST /api/markets (insert/update a market)
- POST /api/import/groww-csv (upload CSV to preview)
- POST /api/import/groww-csv/save (save holdings to portfolio)
- POST /api/auth/register (register returns JWT)
- POST /api/auth/login (login returns JWT)
- GET /api/auth/me (auth required)
- GET /api/portfolio/:uid (auth required)
