# Railway Infrastructure Maintenance Management System

> **🏆 Production Deployment:** This application is currently deployed in the ECR (Eastern Central Railways) Dhanbad headquarters, actively serving over 2,000 employees with enterprise-grade service management and maintenance tracking.

---

A modern, production-ready web application for managing railway infrastructure maintenance operations, service appointments, and maintenance records. Built with enterprise-grade tools and best practices for scalability, performance, and maintainability.

**Design Reference:** [Figma Design System](https://www.figma.com/design/2EVvK2DBbCY923HVumrf0G/Railway-Services-Management-App)

---

## 🎯 Project Overview

A comprehensive Railway Infrastructure Maintenance Management System designed to streamline service appointments and maintenance record tracking for railway electronic applications and appliances. The application provides an intuitive, accessible interface for managing maintenance workflows across the railway network.

    

**Key Features:**
- 📋 **Service Appointment Management** - Schedule and track maintenance appointments
- 🔧 **Maintenance Record Tracking** - Comprehensive logs of all maintenance activities
- 📊 **Real-time Analytics** - Dashboard for maintenance metrics and analytics
- 🎨 **Accessible UI** - WCAG compliant interface for all users

**Note:** This system manages infrastructure maintenance and service appointments only. It does not handle train scheduling or route management.

**Key Responsibilities:**
- End-to-end frontend architecture and UI/UX implementation
- Component library design with Radix UI
- Real-time data synchronization with Supabase
- Performance optimization and developer experience

---

## 🛠️ Technology Stack

### Frontend Architecture
| Layer | Technology |
|-------|-----------|
| **Language** | TypeScript (74.4% - type-safe, production-grade) |
| **Framework** | React 18 (hooks, suspense, concurrent rendering) |
| **Styling** | Tailwind CSS (25.4% - utility-first, responsive design) |
| **Build Tool** | Vite 6.3 (fast dev server, optimized builds) |
| **Component Library** | Radix UI (30+ accessible, unstyled components) |

### UI/UX Components
- **Radix UI Suite** - Accordion, Dialog, Dropdown, Menubar, Navigation, Popover, Scroll Area, Select, Tabs, Tooltip, etc.
- **Data Visualization** - Recharts (charts, analytics, dashboards)
- **Icons** - Lucide React (consistent icon system)
- **Forms** - React Hook Form + CVA (controlled components, validation)
- **Carousels** - Embla Carousel (touch-optimized)
- **Layout** - React Resizable Panels (flexible, responsive layouts)
- **Dark Mode** - next-themes (theme persistence)
- **Notifications** - Sonner (elegant toast notifications)

### Backend & Database
- **Supabase** - PostgreSQL-based backend, real-time APIs, authentication
- **Hono** - Lightweight HTTP server framework
- **Authentication** - Secure user management with Supabase

### Performance & Quality
- **Build Size Optimized** - 319KB repository, efficient bundling
- **Accessibility First** - Radix UI + semantic HTML
- **Responsive Design** - Mobile-first approach with Tailwind CSS
- **Developer Experience** - Fast HMR, TypeScript strict mode

---

## ✨ Core Features

- 📋 **Service Appointment Management** - Schedule, track, and manage maintenance appointments
- 🔧 **Maintenance Record Tracking** - Detailed logs of maintenance history for all appliances
- 📊 **Real-time Analytics** - Live data visualization and dashboards with Recharts
- 🎨 **Accessible UI** - WCAG compliant, keyboard navigation, screen reader support
- 🌓 **Theme Support** - Dark/light mode with persistent preferences
- 📱 **Mobile-First** - Fully responsive design for all devices
- 🔐 **Secure Authentication** - Supabase-managed user authentication
- ⌨️ **Power User Features** - Command palette (cmdk) for advanced workflows
- 📋 **Advanced Forms** - Complex form handling with React Hook Form
- 🎯 **Flexible Layouts** - Resizable panels for customizable workspaces

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation & Development

```bash
# Install dependencies
npm i

# Start development server with HMR
npm run dev
```

Access the app at `http://localhost:5173`

### Production Build

```bash
npm run build
```

Optimized production bundle ready for deployment.

---

## 📁 Architecture & Project Structure

```
├── src/
│   ├── components/          # Reusable, composable React components
│   │   ├── ui/             # Radix UI wrapper components
│   │   └── features/       # Feature-specific components
│   ├── pages/              # Page components & routing
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utilities, helpers, API clients
│   ├── styles/             # Global CSS & Tailwind configuration
│   ├── types/              # TypeScript type definitions
│   └── App.tsx             # Root component
├── package.json            # Dependencies & scripts
├── vite.config.ts          # Vite build configuration
├── tailwind.config.ts      # Tailwind CSS customization
└── tsconfig.json           # TypeScript strict configuration
```

---

## 💻 Development Stack Summary

| Aspect | Details |
|--------|---------|
| **Languages** | TypeScript (74.4%), CSS (25.4%), HTML (0.2%) |
| **Main Framework** | React 18 + Vite 6.3 |
| **Styling** | Tailwind CSS (utility-first, responsive) |
| **UI Components** | Radix UI (30+ accessible primitives) |
| **State Management** | React Context + Hooks |
| **Data Fetching** | Supabase real-time subscriptions |
| **Form Validation** | React Hook Form |
| **Charts & Analytics** | Recharts |
| **Package Manager** | npm |
| **Code Quality** | TypeScript strict mode, ESLint ready |

---

## 🎓 Technical Skills Demonstrated

### Frontend Excellence
- ✅ **Modern React Patterns** - Hooks, Context API, custom hooks for reusability
- ✅ **TypeScript Mastery** - Strict mode, type safety across the stack
- ✅ **Component Architecture** - Reusable, composable components with Radix UI
- ✅ **Responsive Design** - Mobile-first approach with Tailwind CSS
- ✅ **Accessibility** - WCAG compliance, semantic HTML, keyboard support

### Performance & UX
- ✅ **Build Tool Optimization** - Vite for fast development and production builds
- ✅ **Real-time Data** - Supabase integration with live updates
- ✅ **Theme Management** - Dark/light mode support with persistence
- ✅ **Form Handling** - Complex forms with validation and state management
- ✅ **Data Visualization** - Analytics and charts with Recharts

### Developer Experience
- ✅ **Code Organization** - Clear folder structure and component patterns
- ✅ **Documentation** - Well-structured README and inline comments
- ✅ **Maintainability** - Modular design for easy testing and scaling
- ✅ **Setup Automation** - Simple npm scripts for dev and build

---

## 📊 Repository Stats

- **Repository Size:** 319KB
- **Primary Language:** TypeScript (74.4%)
- **Styling:** Tailwind CSS (25.4%)
- **Status:** Active Development
- **Created:** October 2025
- **License:** Open Source
- **Deployment:** ECR Dhanbad, Eastern Central Railways (Production)
- **User Base:** 2,000+ employees
- **Scope:** Railway Infrastructure Maintenance Management (Service Appointments & Maintenance Tracking)

---

## 🔗 Links

- **GitHub Repository:** [PratikThisSide/infra-rail-management](https://github.com/PratikThisSide/infra-rail-management)
- **Design System:** [Figma - Railway Services Management App](https://www.figma.com/design/2EVvK2DBbCY923HVumrf0G/Railway-Services-Management-App)

---

## 👤 Author

**Pratik Raj** - Full Stack Developer  
[GitHub Profile](https://github.com/PratikThisSide)

---

**Last Updated:** June 2026 | **Active Production Deployment**
