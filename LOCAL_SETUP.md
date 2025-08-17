# OS Learning Platform - Local Windows Setup Guide

This guide will help you set up the Operating Systems Learning Platform on your local Windows machine.

## Prerequisites

1. **Node.js 18+**: Download from [nodejs.org](https://nodejs.org/)
2. **Git**: Download from [git-scm.com](https://git-scm.com/)
3. **NeonDB Account**: Sign up at [neon.tech](https://neon.tech/)

## Environment Variables Required

Create a `.env` file in the project root with the following variables:

```env
# Database Configuration (NeonDB)
DATABASE_URL=postgresql://username:password@hostname/database?sslmode=require
PGHOST=your-neon-hostname.neon.tech
PGDATABASE=your-database-name
PGUSER=your-username
PGPASSWORD=your-password
PGPORT=5432

# Application Configuration
NODE_ENV=development
PORT=3000
SESSION_SECRET=your-secure-session-secret-here
```

## Setup Instructions

### 1. Clone/Download the Project
```bash
git clone <repository-url>
cd os-learning-platform
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Database

1. Create a NeonDB account at [neon.tech](https://neon.tech/)
2. Create a new project and database
3. Copy the connection details to your `.env` file
4. Run database migrations:
```bash
npm run db:push
```

### 4. Start the Development Server
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## Project Structure

```
os-learning-platform/
├── src/
│   ├── client/           # React frontend
│   │   ├── components/   # UI components
│   │   ├── pages/        # Application pages
│   │   ├── hooks/        # Custom React hooks
│   │   └── lib/          # Utilities and configuration
│   ├── server/           # Express.js backend
│   │   ├── routes/       # API routes
│   │   └── db/           # Database configuration
│   └── shared/           # Shared types and schemas
├── public/               # Static assets
├── package.json
├── vite.config.ts        # Frontend build configuration
├── tailwind.config.ts    # Styling configuration
└── drizzle.config.ts     # Database configuration
```

## Available Scripts

- `npm run dev` - Start development server (frontend + backend)
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run db:push` - Push database schema changes
- `npm run db:studio` - Open database studio

## Troubleshooting

### Common Issues

1. **Port already in use**: Change the PORT in `.env` file
2. **Database connection error**: Verify DATABASE_URL in `.env`
3. **Module not found**: Run `npm install` again
4. **Build errors**: Clear node_modules and reinstall

### Windows-Specific Notes

- Use PowerShell or Command Prompt (not Git Bash for npm commands)
- If you get permission errors, run as Administrator
- Ensure Windows Defender doesn't block Node.js

## Features

- Interactive C code editor with syntax highlighting
- Real-time compilation and execution simulation
- Process tree visualization with actual PID extraction
- Memory layout visualization showing address spaces
- Pipe communication visualization with data flow
- Progressive level unlocking system
- Code analysis and pattern detection

## Database Schema

The application uses PostgreSQL with the following main tables:
- `users` - User accounts and authentication
- `levels` - Learning level definitions
- `user_progress` - User completion tracking
- `code_submissions` - Saved user code

## Support

For issues specific to local setup:
1. Check the console for error messages
2. Verify all environment variables are set correctly
3. Ensure NeonDB database is accessible
4. Check that all required ports are available