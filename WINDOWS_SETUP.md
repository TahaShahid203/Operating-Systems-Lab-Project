# OS Lab Learning Platform - Windows Setup Guide

## Prerequisites

1. **Install Node.js 18 or higher**
   - Download from: https://nodejs.org/
   - Choose the LTS version
   - Verify installation: `node --version` and `npm --version`

2. **Install Git**
   - Download from: https://git-scm.com/download/win
   - Verify installation: `git --version`

## Step-by-Step Setup

### 1. Clone or Download the Project
```bash
# If using Git
git clone <your-repository-url>
cd os-lab-learning-platform

# Or download and extract the ZIP file
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up NeonDB Database

1. **Create a NeonDB Account**
   - Go to: https://neon.tech/
   - Sign up for a free account
   - Create a new project

2. **Get Your Database Connection String**
   - In your NeonDB dashboard, go to "Connection Details"
   - Copy the connection string (it looks like):
     ```
     postgresql://username:password@ep-example-123456.us-east-1.aws.neon.tech/database_name?sslmode=require
     ```

### 4. Configure Environment Variables

1. **Create a .env file** in the project root directory
2. **Copy the content from .env.example and update with your values:**

```env
# Database Configuration
DATABASE_URL=postgresql://your_username:your_password@your_host.neon.tech/your_database?sslmode=require

# Server Configuration
NODE_ENV=development
PORT=5000
```

**Important:** Replace the DATABASE_URL with your actual NeonDB connection string.

### 5. Initialize the Database
```bash
npm run db:push
```

This command will create all necessary tables in your NeonDB database.

### 6. Start the Development Server

**Option 1: Using Windows batch files (Recommended)**
```bash
# Double-click start.bat or run in command prompt:
start.bat
```

**Option 2: Manual start**
```bash
# Terminal 1: Start the backend server
npx tsx server/index.standalone.ts

# Terminal 2: Start the frontend development server
npx vite --config vite.config.windows.ts
```

**Option 3: Using npm scripts (if configured)**
```bash
npm run dev
```

### 7. Access the Application

Open your web browser and go to:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

## Production Build

### 1. Build the Application
```bash
# Using batch file (Recommended)
build.bat

# Or manually:
npx vite build --config vite.config.windows.ts
npx esbuild server/index.standalone.ts --platform=node --packages=external --bundle --format=esm --outdir=dist --outfile=dist/index.js
```

### 2. Start Production Server
```bash
# Using batch file (Recommended)
start-production.bat

# Or manually:
set NODE_ENV=production
node dist/index.js
```

## Troubleshooting

### Common Issues

1. **"tsx: not found" Error**
   ```bash
   npm install -g tsx
   # Or use npx: npx tsx server/index.ts
   ```

2. **Database Connection Error**
   - Check your DATABASE_URL in the .env file
   - Ensure your NeonDB database is active
   - Verify the connection string format

3. **Port Already in Use**
   - Change the PORT in your .env file
   - Or kill the process using the port:
     ```bash
     netstat -ano | findstr :5000
     taskkill /PID <process_id> /F
     ```

4. **Module Not Found Errors**
   ```bash
   # Delete node_modules and reinstall
   rmdir /s node_modules
   del package-lock.json
   npm install
   ```

### Development Tips

- **Hot Reload**: The development server supports hot reload for both frontend and backend
- **Database Changes**: Run `npm run db:push` after modifying the database schema
- **Logs**: Check the console for detailed error messages and API request logs
- **Windows Batch Files**: Use the provided .bat files for easier development workflow
- **Multiple Projects**: You can run multiple instances by changing the PORT in your .env file

## File Structure

```
os-lab-learning-platform/
├── client/                 # Frontend React application
├── server/                 # Backend Express server
├── shared/                 # Shared TypeScript schemas
├── dist/                   # Built production files
├── .env                    # Environment variables (create this)
├── .env.example           # Environment variables template
├── package.json           # Dependencies and scripts
└── WINDOWS_SETUP.md       # This setup guide
```

## Need Help?

1. Check the console for error messages
2. Verify all prerequisites are installed
3. Ensure your .env file is configured correctly
4. Make sure NeonDB is accessible and the connection string is valid