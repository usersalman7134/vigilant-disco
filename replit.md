# Stream Management Application

## Overview

This is a full-stack RTMP stream management application that allows users to configure, monitor, and relay video streams between different sources and destinations. The application provides a comprehensive dashboard for managing streaming configurations, monitoring stream health with real-time statistics, and viewing detailed logs of streaming activities.

The system is designed to handle RTMP stream processing with features like automatic quality adjustment, connection monitoring, and real-time WebSocket communication for status updates. It includes both a modern React frontend with shadcn/ui components and an Express.js backend with PostgreSQL database integration.

## User Preferences

Preferred communication style: Simple, everyday language.
Target platform: Originally requested Android APK, now interested in private server deployment.
Deployment preference: Private server hosting with production-ready configuration.

## System Architecture

### Frontend Architecture

**Framework & Build System**: React 18 with TypeScript, built using Vite for fast development and optimized production builds. The application uses a modern component-based architecture with functional components and hooks.

**UI Component System**: Built on shadcn/ui component library with Radix UI primitives, providing a consistent design system with full accessibility support. Uses Tailwind CSS for styling with a custom design token system and dark mode support.

**State Management**: Implements TanStack Query (React Query) for server state management, caching, and synchronization. Local component state is managed with React hooks, and real-time updates are handled through WebSocket connections.

**Routing**: Uses Wouter for lightweight client-side routing, providing a minimal routing solution suitable for single-page applications.

**Real-time Communication**: Custom WebSocket hook (`useWebSocket`) manages persistent connections for real-time stream status updates, log streaming, and notifications.

### Backend Architecture

**Server Framework**: Express.js with TypeScript, implementing RESTful API endpoints for stream management operations. Uses middleware for request logging, error handling, and JSON parsing.

**Development Setup**: Vite integration for hot module replacement in development, with automatic server restart and error overlay functionality.

**Stream Processing**: Mock RTMP stream processor that simulates real stream operations (in production, this would integrate with FFmpeg). Handles stream connection, status monitoring, and statistics collection.

**WebSocket Server**: Integrated WebSocket server for real-time communication with clients, broadcasting stream status updates, log entries, and system notifications.

### Data Storage Solutions

**Database**: PostgreSQL with Drizzle ORM for type-safe database operations. Uses Neon Database serverless PostgreSQL for cloud deployment.

**Schema Design**: Three main entities:
- `stream_configurations`: Stores stream source/destination pairs and quality settings
- `stream_sessions`: Tracks active streaming sessions with statistics and status
- `stream_logs`: Maintains detailed logs of streaming activities and errors

**Development Storage**: In-memory storage implementation for development and testing, with the same interface as the database storage layer for easy swapping.

### Authentication and Authorization

Currently implements a development-friendly approach without authentication. The architecture is prepared for future authentication integration with session-based or token-based systems.

### External Dependencies

**Database Integration**: 
- Drizzle ORM with PostgreSQL dialect for type-safe database operations
- Neon Database serverless driver for cloud PostgreSQL connections
- Connection pooling and migration support through drizzle-kit

**UI Framework Dependencies**:
- Radix UI primitives for accessible component foundations
- Tailwind CSS for utility-first styling approach
- Lucide React for consistent iconography
- React Hook Form with Zod validation for form handling

**Development Tools**:
- Vite for fast development builds and HMR
- TypeScript for type safety across the entire stack
- ESBuild for production server bundling
- PostCSS with autoprefixer for CSS processing

**Real-time Features**:
- Native WebSocket API for client-server communication
- Custom WebSocket management with automatic reconnection
- Event-driven architecture for status updates and notifications

The application follows a modern full-stack architecture with clear separation of concerns, type safety throughout, and real-time capabilities for stream monitoring and management.