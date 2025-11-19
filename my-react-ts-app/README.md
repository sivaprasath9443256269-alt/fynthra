# Frontend (my-react-ts-app)

This is the React + TypeScript frontend (Vite). It calls the backend API for market data, imports, and broker connections.

Quick start (local)
1. Install dependencies:

```powershell
cd "D:\mca\mini project\my-react-ts-app"
npm install --no-audit --no-fund
```

2. Configure env vars

- Create `my-react-ts-app/.env` with the following values (or copy `my-react-ts-app/.env.example`):

```text
VITE_MARKET_API=http://localhost:4000/api
VITE_INDIAN_PROVIDER=1
```

3. Run the dev server

```powershell
npm run dev
```

Open the URL printed by Vite (e.g. http://localhost:3000). The Accounts page contains:
- Import Groww CSV: upload a CSV and preview holdings
- Connect Zerodha (Kite): starts the Kite Connect flow; after successful login the frontend captures the `request_token` at `/kite-callback` and POSTs it to the backend to exchange for an access token.

Notes
- The frontend expects the backend API base at `VITE_MARKET_API` (example: `http://localhost:4000/api`).
- For Kite Connect to work locally, ensure the Kite app's redirect URL is set to `http://localhost:3000/kite-callback` (or the URL your dev server uses).
- The demo flow prompts for a `uid` when saving imports or completing Kite connect. Replace this with the authenticated user's UID for production.

Troubleshooting
- If the backend returns Firestore permission errors, enable Cloud Firestore in the GCP project and ensure the service account has access.
# Fyntra

This is a React application built with TypeScript. It serves as a template for creating modern web applications using React and TypeScript.

## Features

- TypeScript for type safety and better development experience.
- Vite as the build tool for fast development and optimized production builds.
- A modular structure with components, pages, hooks, and styles.

## Project Structure

```
my-react-ts-app
├── public
│   └── index.html          # Main HTML file
├── src
│   ├── index.tsx          # Entry point of the application
│   ├── App.tsx            # Main App component
│   ├── components          # Reusable components
│   │   └── Header.tsx     # Header component
│   ├── pages              # Application pages
│   │   └── Home.tsx       # Home page component
│   ├── hooks              # Custom hooks
│   │   └── useExample.ts   # Example custom hook
│   ├── styles             # CSS styles
│   │   └── index.css      # Main stylesheet
│   ├── types              # TypeScript types
│   │   └── index.d.ts     # Type declarations
│   └── react-app-env.d.ts  # React environment types
├── package.json           # npm configuration
├── tsconfig.json          # TypeScript configuration
├── vite.config.ts         # Vite configuration
├── .gitignore             # Git ignore file
└── README.md              # Project documentation
```

## Getting Started

To get started with the project, follow these steps:

1. Clone the repository:
   ```
   git clone <repository-url>
   ```

2. Navigate to the project directory:
   ```
   cd my-react-ts-app
   ```

3. Install the dependencies:
   ```
   npm install
   ```

4. Start the development server:
   ```
   npm run dev
   ```

5. Open your browser and go to `http://localhost:3000` to see the application in action.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request for any improvements or features you would like to add.

## License

This project is licensed under the MIT License. See the LICENSE file for details.