# ChitChat - Real-time Communication Platform

## Overview

ChitChat is a full-featured real-time communication platform that combines traditional chat functionality with modern multimedia capabilities. The application enables users to connect through text messaging, video calls, voice calls, screen sharing, and interactive features like games and whiteboards. Built with a focus on aesthetics using pastel themes and glass-morphism design elements, ChitChat provides an engaging social experience for learning, gaming, watching movies together, and casual conversations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: Zustand for global state management with persistence for authentication
- **UI Components**: Shadcn/ui component library built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with custom pastel theme system and glass-morphism effects
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for full-stack type safety
- **API Design**: RESTful endpoints with WebSocket integration for real-time features
- **Authentication**: Session-based authentication with bcrypt for password hashing
- **File Handling**: Multer middleware for file uploads with size limitations

### Database Layer
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless hosting
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Connection**: Connection pooling with @neondatabase/serverless

### Real-time Communication
- **WebSocket Server**: Native WebSocket implementation for instant messaging and presence
- **WebRTC**: Direct peer-to-peer communication for video/audio calls and screen sharing
- **Connection Management**: Automatic reconnection logic with exponential backoff

### Data Models
The application uses a comprehensive schema including:
- **Users**: Authentication, profiles, online status, and preferences
- **Friendships**: Friend relationships with pending/accepted/blocked states
- **Rooms**: Chat rooms with privacy settings and themes
- **Messages**: Text, file, image, and system messages with metadata
- **Invitations**: External invitation system for user acquisition

### Authentication & Authorization
- **Session Management**: Persistent authentication state with Zustand
- **Password Security**: Bcrypt hashing with salt rounds
- **Request Authorization**: Bearer token authentication for API endpoints
- **User Context**: Global authentication state accessible throughout the application

### File Management
- **Upload Handling**: Multer-based file processing with type validation
- **Size Limits**: 50MB maximum file size with client-side validation
- **Storage**: Local file system storage (configurable for cloud providers)
- **Media Support**: Images, documents, and general file attachments

### Theme System
- **Dynamic Themes**: Six predefined pastel color schemes
- **CSS Variables**: Custom property-based theming for runtime switching
- **Glass Effects**: Backdrop blur and transparency effects throughout the interface
- **Responsive Design**: Mobile-first approach with Tailwind breakpoints

### Interactive Features
- **Games**: Built-in mini-games including Tic-tac-toe, quizzes, and drawing games
- **Whiteboard**: Collaborative drawing canvas with multiple tools
- **Emoji System**: Custom emoji picker with categorized emoji sets
- **Video Calls**: WebRTC-based video conferencing with screen sharing capabilities

## External Dependencies

### Core Framework Dependencies
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight routing library
- **zustand**: State management with persistence

### UI & Styling
- **@radix-ui/***: Accessible UI primitives for all interactive components
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Utility for component variant styling
- **clsx**: Conditional className utility

### Backend Services
- **@neondatabase/serverless**: PostgreSQL database hosting
- **drizzle-orm**: Type-safe database ORM
- **express**: Web application framework
- **ws**: WebSocket library for real-time communication

### Authentication & Security
- **bcrypt**: Password hashing and verification
- **multer**: File upload middleware
- **uuid**: Unique identifier generation

### Development Tools
- **typescript**: Static type checking
- **vite**: Build tool and development server
- **esbuild**: JavaScript bundler for production
- **tsx**: TypeScript execution for Node.js

### Real-time Communication
- **WebSocket API**: Native browser WebSocket for real-time messaging
- **WebRTC API**: Browser-native peer-to-peer communication
- **MediaDevices API**: Camera and microphone access for video calls

The architecture emphasizes type safety, real-time capabilities, and user experience through modern web technologies and a component-driven design approach.