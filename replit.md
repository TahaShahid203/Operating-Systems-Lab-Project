# OS Lab Learning Platform

## Overview

An interactive web-based platform for learning Operating Systems concepts through hands-on C programming exercises, simulations, and visualizations. The application provides a progressive learning path with 15 levels covering core OS topics like process management, memory allocation, scheduling algorithms, and inter-process communication. Students can write, compile, and execute C code in an integrated development environment while visualizing concepts through interactive animations and simulations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture (Refactored August 2025)
- **React + TypeScript**: Component-based UI with type safety using React 18 and TypeScript
- **Vite Build System**: Fast development server with production builds for local deployment
- **Tailwind CSS + shadcn/ui**: Utility-first styling with consistent design system components
- **TanStack Query**: Server state management with enhanced error handling and real-time updates
- **Wouter**: Lightweight client-side routing optimized for local Windows deployment
- **React Hook Form**: Form state management with Zod validation integration

### Backend Architecture (Fully Refactored)
- **Express.js**: RESTful API server with CORS support for local development
- **TypeScript**: Type-safe server-side development with ES modules
- **Database Storage**: Complete migration from in-memory to PostgreSQL with NeonDB
- **Session Management**: PostgreSQL-backed sessions with connect-pg-simple
- **Modular Architecture**: Separated concerns with dedicated files for routes, storage, and compilation

### Data Storage Solutions (Production Ready)
- **Drizzle ORM**: Type-safe database operations with full PostgreSQL integration
- **NeonDB**: Cloud PostgreSQL database with SSL support for production deployment
- **Schema-first Design**: Comprehensive shared schemas with Zod validation
- **Migration System**: Automated database schema management with drizzle-kit

### Visualization System (Enhanced with Real Data)
- **Process Tree Analysis**: Now extracts actual PIDs from program execution output
- **Memory Layout Detection**: Parses real memory addresses and process information
- **Code Pattern Recognition**: Advanced analysis of C code structures and system calls
- **Real-time Output Processing**: Visualizations update based on actual program execution results

### Code Execution Environment
- **Browser-based Compiler**: Simulated C compilation and execution for educational purposes
- **Multi-file Project Support**: Students can work with multiple C files, headers, and Makefiles
- **Terminal Emulator**: Virtual console for compilation and program execution
- **Syntax Highlighting**: Code editor with C language support and auto-completion

### Visualization System
- **Interactive Components**: Process tree visualizers, memory layout simulators, and scheduling animations
- **Level-specific Visualizations**: Each OS concept has tailored visual representations
- **Real-time Updates**: Visualizations respond to code changes and execution results

### Learning Management Features
- **Progressive Unlocking**: Levels unlock based on completion of previous levels
- **Progress Tracking**: Detailed user progress with exercise completion status
- **Code Persistence**: Student code is saved and restored between sessions
- **Achievement System**: Badges and progress indicators for motivation

### Authentication and Session Management (Production Ready)
- **Demo Mode**: Uses hardcoded user ID for demonstration purposes
- **PostgreSQL Sessions**: Complete session management with connect-pg-simple
- **Secure Configuration**: Environment-based secrets with development/production modes
- **Ready for Extension**: Architecture fully supports user registration and authentication systems

### Windows Standalone Deployment (Updated August 2025)
- **Complete Replit Independence**: All Replit-specific dependencies removed for standalone operation
- **Windows Batch Scripts**: Automated start.bat, build.bat, and start-production.bat for easy development
- **Standalone Server**: Clean server/index.standalone.ts without Replit dependencies
- **NeonDB Integration**: Cloud PostgreSQL database with local development workflow
- **Windows Configuration**: Custom vite.config.windows.ts for Windows-optimized build process
- **Comprehensive Documentation**: Step-by-step Windows setup guide with troubleshooting

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Query for state management
- **Build Tools**: Vite for development and bundling, ESBuild for server compilation
- **TypeScript**: Full-stack type safety with shared schema definitions

### UI and Styling
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Radix UI**: Accessible component primitives for dialogs, dropdowns, and form elements
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Type-safe component variant handling

### Database and ORM
- **Drizzle ORM**: Type-safe database operations with migration support
- **Neon Database**: Serverless PostgreSQL database hosting
- **PostgreSQL**: Production database with Drizzle schema definitions

### Development Tools
- **Windows Batch Scripts**: Automated development workflow with start.bat, build.bat, and start-production.bat
- **PostCSS**: CSS processing with Tailwind CSS compilation
- **TSX**: TypeScript execution for development server
- **Concurrently**: Parallel execution of frontend and backend servers for development
- **Standalone Configuration**: Independent build and development setup for Windows environment

### Code Editor Features
- **Monaco Editor** (implied): Syntax highlighting and code editing capabilities
- **C Language Support**: Syntax highlighting, auto-completion, and error detection
- **Multi-file Management**: Support for headers, source files, and build scripts

### Educational Content
- **Level Templates**: Pre-configured code templates for each learning level
- **Exercise Framework**: Structured exercises with objectives and validation
- **Simulation Data**: Process trees, memory layouts, and scheduling algorithms