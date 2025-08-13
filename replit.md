# WhatsApp Web Clone - MERN Stack

## Overview

This is a full-stack WhatsApp Web clone application built using the MERN stack (MongoDB, Express.js, React, Node.js). The application simulates real-time WhatsApp conversations using webhook data and provides a responsive, mobile-friendly interface that mimics the original WhatsApp Web experience. The system processes webhook payloads, stores messages in MongoDB, and allows users to view conversations and send new messages (for storage only, not external sending).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The frontend is built using **React with TypeScript** and follows a modern component-based architecture:

- **Framework**: React 18 with TypeScript for type safety and better development experience
- **UI Framework**: Shadcn/UI components built on top of Radix UI primitives for accessibility and consistency
- **Styling**: Tailwind CSS with custom WhatsApp-themed color scheme and responsive design
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized production builds

The UI is designed to closely replicate WhatsApp Web's interface with:
- Sidebar for conversation list with search functionality
- Main chat panel with message bubbles and status indicators
- Responsive design that works on both desktop and mobile devices
- Real-time message status updates (sent, delivered, read)

### Backend Architecture

The backend uses **Node.js with Express** following a RESTful API pattern:

- **Framework**: Express.js for HTTP server and middleware
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Design**: RESTful endpoints for conversations and messages
- **Storage Layer**: Abstracted storage interface with in-memory implementation (designed for easy database integration)
- **Webhook Processing**: Dedicated webhook processor for handling WhatsApp Business API payloads

Key API endpoints include:
- `GET /api/conversations` - Fetch all conversations
- `GET /api/conversations/:waId/messages` - Fetch messages for a specific conversation
- `POST /api/messages` - Send/store new messages

### Data Storage Solutions

The application uses **MongoDB** with **Mongoose ODM** for data persistence:

- **Database**: MongoDB (NoSQL document database)
- **ODM**: Mongoose for schema validation and data modeling
- **Schema Design**: Four main collections:
  - `users` - User authentication data
  - `conversations` - Chat metadata and participant information
  - `processed_messages` - Individual messages with status tracking
  - `webhook_payloads` - Raw webhook data for processing

The storage layer is abstracted through an interface pattern, allowing for easy switching between MongoDB and in-memory storage implementations (falls back to in-memory if no MongoDB URI is provided).

### Authentication and Authorization

The application includes a basic user authentication system:
- User registration and login capabilities
- Session-based authentication (prepared for PostgreSQL session storage)
- Protected routes and API endpoints

### Build and Deployment Architecture

The project uses a **monorepo structure** with shared code:

- **Monorepo Layout**: Client, server, and shared code in organized directories
- **Shared Schema**: Common TypeScript interfaces and Zod validation schemas
- **Build Process**: Vite for frontend, esbuild for backend bundling
- **Development**: Hot reloading for both frontend and backend
- **Production**: Optimized builds with static asset serving

## External Dependencies

### Core Frontend Dependencies
- **React Query (@tanstack/react-query)** - Server state management and caching
- **Radix UI Components** - Accessible UI primitives for dialogs, dropdowns, etc.
- **Tailwind CSS** - Utility-first CSS framework for styling
- **React Hook Form** - Form handling and validation
- **Date-fns** - Date manipulation and formatting utilities

### Backend Dependencies
- **Express.js** - Web application framework for Node.js
- **Drizzle ORM** - TypeScript ORM for database operations
- **Neon Database (@neondatabase/serverless)** - Serverless PostgreSQL connection
- **Connect-pg-simple** - PostgreSQL session store for Express sessions
- **Zod** - Runtime type validation and schema validation

### Development Tools
- **TypeScript** - Static type checking across the entire stack
- **Vite** - Frontend build tool with hot module replacement
- **ESBuild** - Fast JavaScript/TypeScript bundler for backend
- **Drizzle Kit** - Database migration and schema management tool

### Deployment Services
- **Neon** - Serverless PostgreSQL database hosting
- **Replit** - Development and hosting platform (based on Replit-specific configurations)

The architecture is designed to be scalable and maintainable, with clear separation of concerns between frontend presentation, backend business logic, and data persistence layers. The webhook processing system allows for real-time message updates while maintaining data integrity through proper schema validation.