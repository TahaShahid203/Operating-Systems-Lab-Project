# Complete Deployment Guide - OS Learning Platform

## 🎯 Overview

This guide provides step-by-step instructions to set up the Operating Systems Learning Platform on your local Windows machine, completely independent of any cloud service references.

## 📋 Prerequisites

### Required Software

1. **Node.js 18 or higher**
   - Download from: https://nodejs.org/
   - Verify installation: `node --version` and `npm --version`

2. **Git (Optional)**
   - Download from: https://git-scm.com/
   - For version control and easy updates

3. **NeonDB Account**
   - Sign up at: https://neon.tech/
   - Free tier is sufficient for development

## 🗄️ Database Setup (NeonDB)

### 1. Create NeonDB Account
1. Go to https://neon.tech/ and sign up
2. Create a new project
3. Choose the free tier
4. Note down your connection details

### 2. Get Database Connection String
1. In your NeonDB dashboard, go to "Connection Details"
2. Copy the connection string that looks like:
   ```
   postgresql://username:password@hostname/database?sslmode=require
   ```

## ⚙️ Local Setup Instructions

### 1. Download and Extract Project
1. Download all project files to a folder (e.g., `C:\os-learning-platform\`)
2. Open Command Prompt or PowerShell as Administrator
3. Navigate to the project folder:
   ```cmd
   cd C:\os-learning-platform
   ```

### 2. Install Dependencies
```cmd
npm install
```

### 3. Environment Configuration
1. Create a `.env` file in the project root:
   ```env
   # Database Configuration (from NeonDB)
   DATABASE_URL=postgresql://your-username:your-password@your-host/your-database?sslmode=require
   PGHOST=your-neon-hostname.neon.tech
   PGDATABASE=your-database-name
   PGUSER=your-username
   PGPASSWORD=your-password
   PGPORT=5432

   # Application Configuration
   NODE_ENV=development
   PORT=3000
   SESSION_SECRET=your-secure-random-string-here
   ```

2. Replace the database values with your actual NeonDB credentials

### 4. Initialize Database
```cmd
npm run db:push
```

This command will:
- Create all necessary tables
- Set up the database schema
- Initialize sample data

### 5. Start the Application
```cmd
npm run dev
```

The application will start:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## 🌐 Access the Application

1. Open your web browser
2. Navigate to: http://localhost:5173
3. You should see the OS Learning Platform dashboard

## 🛠️ Available Features

### ✅ Fixed Visualizations (Now Using Real Program Output)
- **Process Tree Visualizer**: Shows actual PIDs from program execution
- **Memory Layout Visualizer**: Displays real memory changes during exec() calls
- **Pipe Communication**: Animates actual data flow from program output

### 📚 Learning Levels
1. **Level 1**: Basic C compilation and Hello World
2. **Level 2**: Multi-file projects with Makefiles
3. **Level 3**: Process creation with fork()
4. **Level 4**: Process execution with exec()
5. **Level 5**: Inter-process communication with pipes

### 🎯 Core Features
- Interactive code editor with syntax highlighting
- Real-time compilation simulation
- Progress tracking and level unlocking
- Code analysis and pattern detection
- Enhanced terminal with command history

## 📁 Project Structure

```
os-learning-platform/
├── src/
│   ├── client/           # React frontend application
│   │   ├── src/
│   │   │   ├── components/   # UI components
│   │   │   ├── pages/        # Application pages
│   │   │   ├── hooks/        # Custom React hooks
│   │   │   └── lib/          # Utilities
│   │   └── index.html
│   ├── server/           # Express.js backend
│   │   ├── index.ts          # Server entry point
│   │   ├── routes.ts         # API routes
│   │   ├── db.ts            # Database connection
│   │   ├── storage.ts       # Data access layer
│   │   ├── compiler.ts      # Code compilation simulation
│   │   └── levelGenerator.ts # Level initialization
│   └── shared/           # Shared types and schemas
│       └── schema.ts        # Database schema and types
├── package.json
├── vite.config.ts        # Frontend build configuration
├── drizzle.config.ts     # Database configuration
├── tailwind.config.ts    # Styling configuration
├── .env                  # Environment variables (create this)
└── README.md
```

## 🔧 Available Commands

```cmd
# Development
npm run dev              # Start both frontend and backend
npm run dev:client       # Start only frontend
npm run dev:server       # Start only backend

# Production Build
npm run build           # Build for production
npm run start           # Start production server

# Database
npm run db:push         # Push schema changes to database
npm run db:studio       # Open database management studio
npm run db:generate     # Generate database migrations
```

## 🐛 Troubleshooting

### Common Issues

#### Port Already in Use
```cmd
Error: listen EADDRINUSE: address already in use :::3000
```
**Solution**: Change the PORT in your `.env` file to a different number (e.g., 3001)

#### Database Connection Error
```cmd
Error: Connection refused
```
**Solutions**:
1. Verify your DATABASE_URL is correct
2. Check that your NeonDB instance is running
3. Ensure your IP is allowlisted in NeonDB (usually automatic)

#### Module Not Found
```cmd
Error: Cannot find module
```
**Solution**: Delete `node_modules` and reinstall:
```cmd
rmdir /s node_modules
npm install
```

#### Permission Denied (Windows)
```cmd
Error: EPERM: operation not permitted
```
**Solution**: Run Command Prompt as Administrator

### Windows-Specific Notes

1. **Use PowerShell or Command Prompt** (not Git Bash for npm commands)
2. **Antivirus Software**: Add the project folder to exclusions
3. **Windows Firewall**: Allow Node.js through firewall when prompted
4. **Long Path Names**: Enable long path support if you encounter path length issues

## 🔒 Security Considerations

### For Production Deployment

1. **Change SESSION_SECRET**: Use a strong, random string
2. **Environment Variables**: Never commit `.env` file to version control
3. **Database Access**: Use environment-specific database credentials
4. **HTTPS**: Enable SSL certificates for production
5. **CORS**: Configure proper CORS settings for your domain

## 📈 Performance Optimization

### For Better Performance

1. **Memory Usage**: Increase Node.js memory limit if needed:
   ```cmd
   set NODE_OPTIONS=--max-old-space-size=4096
   ```

2. **Concurrent Connections**: Adjust based on your system:
   ```env
   UV_THREADPOOL_SIZE=8
   ```

## 🔄 Updates and Maintenance

### Keeping the Platform Updated

1. **Dependencies**: Regularly update packages:
   ```cmd
   npm update
   ```

2. **Database**: Apply new migrations:
   ```cmd
   npm run db:push
   ```

3. **Code**: Pull latest changes if using Git:
   ```cmd
   git pull origin main
   npm install
   npm run db:push
   ```

## 🎓 Educational Content

### What You'll Learn

- **C Programming**: Syntax, compilation, and best practices
- **Process Management**: fork(), exec(), wait() system calls
- **Memory Management**: Process memory layout and allocation
- **Inter-Process Communication**: Pipes, signals, and message passing
- **Build Systems**: Makefiles and project organization
- **Operating System Concepts**: Process trees, scheduling, and system calls

## 🆘 Support

If you encounter issues:

1. **Check the browser console** for error messages
2. **Review the terminal output** for server errors
3. **Verify environment variables** are set correctly
4. **Ensure NeonDB connection** is working
5. **Check Windows Firewall** and antivirus settings

## ✅ Success Verification

The platform is working correctly when you can:

1. ✅ Access http://localhost:5173 without errors
2. ✅ See the learning levels in the sidebar
3. ✅ Write and run C code in the editor
4. ✅ See visualizations update with your code
5. ✅ Navigate between different levels
6. ✅ Submit code and see progress tracking

---

**Congratulations!** You now have a fully functional Operating Systems Learning Platform running locally on your Windows machine. The visualizations now use real program output, making the learning experience more authentic and educational.