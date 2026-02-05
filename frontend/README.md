# NexusAI Protocol: Frontend

This is the React-based frontend for the NexusAI Protocol (Smart Rule-Based Advisor). It delivers a premium executive dashboard experience for organizational governance.

## 🏗 Architecture

- **React 18**: Core framework.
- **Craco**: Used for advanced configuration without ejecting.
- **Tailwind CSS**: Utility-first styling with a custom dark-mode-first aesthetic.
- **Lucide React**: Vector icons for a clean enterprise look.
- **Sonner**: High-performance toast notifications.
- **Radix UI**: Accessible UI primitives.

## 🚀 Getting Started

### Installation
```bash
npm install
```

### Environment Variables
Ensure you have a `.env` file with the following:
```env
REACT_APP_API_BASE_URL=http://localhost:5000
REACT_APP_API_MODE=mock # 'mock' for standalone testing, 'live' for real backend
```

### Development
```bash
npm start
```
Runs the app on [http://localhost:3000](http://localhost:3000).

### Build
```bash
npm run build
```
Optimizes the application for production.

### Testing
We use Jest and React Testing Library for comprehensive coverage:
```bash
npm test
```

## 📂 Directory Structure

- `src/components`: Reusable UI components (Shadcn/UI base).
- `src/context`: React Context providers for Auth and Smart Rules.
- `src/pages`: Main page layouts (Dashboard, Admin, Requests).
- `src/services`: API abstraction layer.
- `src/__tests__`: Automated test suites.
- `src/testutils.tsx`: Shared testing utilities and global mocks.

## 🎨 Design System
The project follows a "Glassmorphism" and "Carbon" inspired aesthetic, utilizing soft shadows, subtle borders, and high-contrast typography to ensure a premium enterprise feel.
