# DualScan.ai Frontend

A React-based frontend application for the DualScan.ai medical image analysis platform.

## Features

- **User Authentication**: Login and signup functionality
- **Dashboard**: User dashboard with analysis overview
- **Medical Image Analysis**: 
  - Brain tumor detection from MRI scans
  - Pneumonia detection from chest X-rays
- **Analysis History**: View past medical analyses
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **Shadcn/ui** for UI components
- **React Router** for navigation
- **TanStack Query** for API state management

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API running on `http://localhost:5000`

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:8080`

### Backend Integration

The frontend expects the backend API to be running on `http://localhost:5000` with the following endpoints:

#### Authentication
- `POST /register` - User registration
- `POST /login` - User login
- `GET /profile/:id` - Get user profile
- `PUT /profile/:id` - Update user profile

#### Brain Analysis
- `POST /brain/analyze` - Analyze brain MRI
- `GET /brain/history` - Get analysis history
- `GET /brain/analysis/:id` - Get specific analysis

#### Pneumonia Analysis
- `POST /pneumonia/predict` - Analyze chest X-ray
- `GET /pneumonia/history` - Get analysis history
- `GET /pneumonia/analysis/:id` - Get specific analysis

## Project Structure

```
src/
├── components/
│   ├── ui/           # Reusable UI components
│   └── Navbar.tsx    # Navigation component
├── pages/
│   ├── Index.tsx     # Landing page
│   ├── Login.tsx     # Login page
│   ├── Signup.tsx    # Registration page
│   ├── Dashboard.tsx # User dashboard
│   ├── Analysis.tsx  # Analysis page
│   └── NotFound.tsx  # 404 page
├── services/
│   └── api.ts        # API service functions
├── hooks/
│   └── use-toast.ts  # Toast notification hook
└── lib/
    └── utils.ts      # Utility functions
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Environment Variables

The frontend connects to the backend API at `http://localhost:5000` by default. This can be configured in `src/services/api.ts`.

## Authentication Flow

1. User registers/logs in through the authentication pages
2. JWT token is stored in localStorage
3. Token is included in API requests via Authorization header
4. User can access protected routes (Dashboard, Analysis)
5. Logout clears the token and redirects to home

## Medical Analysis Flow

1. User navigates to Dashboard
2. Selects analysis type (Brain or Pneumonia)
3. Uploads medical image file
4. Image is sent to backend for processing
5. Results are displayed with confidence scores
6. Analysis is saved to user's history

## UI Components

The application uses Shadcn/ui components for consistent design:

- Cards, Buttons, Inputs, Labels
- Alerts, Badges, Tabs
- Toast notifications
- Progress indicators
- Avatar components

## Responsive Design

The application is fully responsive with:
- Mobile-first design approach
- Responsive navigation with mobile menu
- Adaptive layouts for different screen sizes
- Touch-friendly interface elements