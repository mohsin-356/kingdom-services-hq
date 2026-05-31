# Kingdom Come Services Project Documentation

## Table of Contents
- [Project Overview](#project-overview)
- [Frontend Architecture](#frontend-architecture)
- [Backend Architecture](#backend-architecture)
- [Database Schema](#database-schema)
- [Admin Dashboard Requirements](#admin-dashboard-requirements)
- [Email Integration Requirements](#email-integration-requirements)
- [Deployment Configuration](#deployment-configuration)
- [Development Environment Setup](#development-environment-setup)

<a name="project-overview"></a>
## Project Overview

Kingdom Come Services is a professional junk removal and moving services website serving Jackson, Mississippi and surrounding areas. The application is built with Next.js 15 (App Router), MongoDB Atlas, and features a modern, responsive design with advanced animations using GSAP and Framer Motion.

### Key Features
- Professional junk removal services
- Moving assistance and furniture hauling
- Construction debris removal
- Scrap metal recycling
- Pressure washing services
- Hazardous cleanup services
- Admin dashboard for booking management
- Responsive design optimized for all devices

### Technology Stack
- **Framework**: Next.js 15 (App Router)
- **Database**: MongoDB Atlas
- **Styling**: Tailwind CSS v4, Bebas Neue font, DM Sans font
- **Animations**: GSAP, Framer Motion
- **Authentication**: NextAuth.js with JWT and Google OAuth
- **State Management**: React Query (TanStack Query)
- **UI Components**: shadcn/ui components
- **Icons**: Lucide React
- **Forms**: React Hook Form with Zod validation

<a name="frontend-architecture"></a>
## Frontend Architecture

### Component Structure

The frontend follows a modular component architecture organized by functionality:

```
src/components/
├── about/           # About page components
├── providers/       # Context providers (SessionProvider, QueryProvider)
├── services/        # Services page components
├── site/            # Site-wide components (Hero, Navbar, Footer, etc.)
├── ui/              # UI library components (shadcn/ui)
└── SplashScreen.tsx # Splash screen component
```

### Core Components

#### Layout Components
- `app/layout.tsx`: Root layout with global providers and navigation
- `app/page.tsx`: Home page with hero section, trust strip, services grid, stats, process, testimonials, service area, gallery preview, pricing teaser, and CTA section
- `app/services/layout.tsx`: Services page layout with metadata
- `app/admin/layout.tsx`: Admin dashboard layout

#### Navigation Components
- `src/components/site/Navbar.tsx`: Responsive navigation with mobile menu
- `src/components/site/Footer.tsx`: Comprehensive footer with contact information and service links

#### Hero & Marketing Components
- `src/components/site/Hero.tsx`: Animated hero section with parallax effects
- `src/components/site/Marquee.tsx`: Trust strip with animated marquee
- `src/components/site/ServicesGrid.tsx`: Grid of service offerings
- `src/components/site/Stats.tsx`: Animated statistics section
- `src/components/site/Process.tsx`: 3-step process explanation
- `src/components/site/Testimonials.tsx`: Customer testimonials carousel
- `src/components/site/ServiceArea.tsx`: Service area coverage visualization
- `src/components/site/GalleryPreview.tsx`: Gallery preview section
- `src/components/site/PricingTeaser.tsx`: Pricing cards with different service tiers
- `src/components/site/CTASection.tsx`: Call-to-action section

#### Services Page Components
- `src/components/services/ServicesTabs.tsx`: Tab-based navigation for services
- `src/components/services/WhatWeRemove.tsx`: Interactive tab system for what items are removed
- `src/components/services/BeforeAfterSection.tsx`: Before/after comparison section
- `src/components/services/HowItWorks.tsx`: Process timeline
- `src/components/services/WhyChooseUs.tsx`: Feature cards highlighting service advantages
- `src/components/services/ServicesCTA.tsx`: Final call-to-action

### UI/UX Patterns & Design System

#### Color Palette
- Primary: `#1E6FFF` (blue-accent)
- Secondary: `#3B8EFF` (blue-bright)
- Backgrounds: `#020917`, `#050E1F`, `#0A1628` (dark navy blues)
- Text: `#F0F4FF` (white-100), `#F0F4FF` (white-60), `#F0F4FF` (white-20)
- Borders: `rgba(30,111,255,0.2)`, `rgba(30,111,255,0.5)`

#### Typography
- Headings: Bebas Neue (font-display class)
- Body text: DM Sans (font-sans class)

#### Animation System
- **GSAP**: Used for scroll-triggered animations, parallax effects, and complex sequences
- **Framer Motion**: Used for simple animations, transitions, and hover effects
- **Lenis**: Smooth scrolling implementation

#### Responsive Design
- Mobile-first approach with breakpoints at `md` (768px) and `lg` (1024px)
- Flexible grid layouts using Tailwind's grid system
- Mobile navigation with hamburger menu and dropdowns
- Touch-friendly interactions and spacing

### State Management & Client-Side Logic

#### Data Fetching
- Server Components: Use `fetch()` for server-side data fetching
- Client Components: Use TanStack Query (`useQuery`, `useMutation`) for client-side data fetching and mutations
- Server Actions: Implemented in `src/lib/actions.ts` for form submissions

#### Authentication State
- JWT-based authentication with custom auth system in `src/lib/auth.ts`
- NextAuth.js integration for Google OAuth
- Session provider wrapping the entire application

#### Form Handling
- React Hook Form with Zod validation
- Server actions for form submission
- Real-time validation feedback

### Pages & Layouts

#### Main Pages
- `app/page.tsx`: Home page with marketing sections
- `app/services/page.tsx`: Services page with tab-based navigation
- `app/about/page.tsx`: About page
- `app/gallery/page.tsx`: Gallery page
- `app/pricing/page.tsx`: Pricing page
- `app/contact/page.tsx`: Contact page with booking form
- `app/privacy/page.tsx`: Privacy policy
- `app/terms/page.tsx`: Terms of service

#### Admin Pages
- `app/admin/login/page.tsx`: Admin login page
- `app/admin/page.tsx`: Admin dashboard with booking management

#### API Routes
- `app/api/auth/[...nextauth]/route.ts`: NextAuth configuration
- `app/api/bookings/route.ts`: Booking CRUD operations
- `app/api/revenue/route.ts`: Revenue tracking
- `app/api/seed/route.ts`: Database seeding
- `app/api/stats/route.ts`: Statistics aggregation

### Responsive Design Patterns

- **Mobile**: Single-column layouts, touch-friendly controls, simplified navigation
- **Tablet**: Two-column layouts for grids, expanded navigation
- **Desktop**: Multi-column layouts, hover effects, complex animations
- **Breakpoints**: `sm` (640px), `md` (768px), `lg` (1024px), `xl` (1280px)

<a name="backend-architecture"></a>
## Backend Architecture

### API Route Documentation

#### Authentication Routes
- `GET /api/auth/me`: Check authentication status and return user info
- `POST /api/auth/login`: User login with email/password
- `POST /api/auth/logout`: User logout
- `POST /api/auth/signup`: User registration
- `GET /api/auth/[...nextauth]`: NextAuth.js configuration

#### Booking Routes
- `GET /api/bookings`: Retrieve bookings with optional filtering
- `POST /api/bookings`: Create new booking
- `PATCH /api/bookings/[id]`: Update booking status

#### Revenue Routes
- `GET /api/revenue`: Retrieve revenue records
- `POST /api/revenue`: Create new revenue record

#### Utility Routes
- `GET /api/seed`: Seed database with admin user
- `GET /api/stats`: Retrieve aggregated statistics

### Authentication System

#### JWT Authentication
- Custom JWT implementation in `src/lib/auth.ts`
- Uses `jose` library for JWT signing and verification
- Secret key stored in environment variable `JWT_SECRET`
- Token includes user payload with `sub`, `email`, `name`, `role`
- Tokens expire after 7 days

#### NextAuth.js Integration
- Google OAuth provider configured
- Custom callbacks for user creation and session management
- Role-based access control using JWT tokens
- Session strategy configured as JWT

### Server-Side Logic & Business Rules

#### Booking Workflow
- Booking creation with auto-registration of users
- Booking reference generation (KCS-XXXXXX format)
- Email-based user creation if email provided
- Status management (pending, confirmed, in_progress, completed, cancelled)

#### Revenue Tracking
- Revenue records stored in MongoDB collection
- Aggregated statistics available via `/api/stats` endpoint
- Local storage fallback for client-side revenue tracking

#### Service Area Management
- Service radius configured in `src/lib/settings-store.ts`
- Cities list maintained in `src/lib/services.ts`

### Error Handling & Validation

#### Client-Side Validation
- Zod schema validation for form inputs
- Real-time error display using React Hook Form
- Custom error messages for user feedback

#### Server-Side Validation
- Input validation in API routes
- Error handling with appropriate HTTP status codes
- Detailed error logging for debugging

#### Global Error Handling
- `src/lib/error-capture.ts`: Error capture and reporting
- `src/lib/error-page.ts`: Custom error page components

### Security Measures & Middleware

#### Authentication Middleware
- `middleware.ts`: Protects admin routes with JWT and NextAuth token validation
- Checks both custom JWT token and NextAuth session token
- Redirects unauthenticated users to login page

#### Security Headers
- CSP (Content Security Policy) headers configured
- XSS protection through proper escaping
- Secure cookie attributes for authentication cookies

#### Input Sanitization
- MongoDB query sanitization to prevent injection attacks
- Input validation using Zod schemas
- Proper escaping of user-generated content

### Database Connection & Query Patterns

#### MongoDB Connection
- Connection pooling implemented in `src/lib/mongodb.ts`
- Global connection caching to prevent multiple connections
- Environment-based configuration

#### Query Optimization
- Indexing strategies for frequently queried fields
- Efficient use of MongoDB aggregation pipelines
- Pagination support for large datasets

#### Data Modeling
- Mongoose schemas with proper type definitions
- Timestamps enabled for created/updated timestamps
- Field validation and constraints

<a name="database-schema"></a>
## Database Schema

### Collections & Models

#### Booking Model (`src/models/Booking.ts`)
- `customer_name`: string (required)
- `phone`: string (required)
- `email`: string (optional)
- `service_type`: string (required)
- `address`: string (required)
- `preferred_date`: string (optional)
- `time_slot`: string (optional)
- `notes`: string (optional)
- `status`: enum ["pending", "confirmed", "in_progress", "completed", "cancelled"]
- `booking_ref`: string (required)
- `distance_mi`: number (optional)
- `price_estimate`: number (optional)
- `created_at`: Date (timestamp)
- `updated_at`: Date (timestamp)

#### Revenue Model (`src/models/Revenue.ts`)
- `jobDescription`: string (required)
- `amount`: number (required)
- `serviceType`: string (required)
- `customerName`: string (optional)
- `completedDate`: string (required)
- `createdAt`: Date (timestamp)

#### Settings Model (`src/models/Settings.ts`)
- `key`: string (required, unique)
- `value`: string (required)

#### User Model (`src/models/User.ts`)
- `name`: string (required)
- `email`: string (required, unique)
- `password`: string (optional, hashed)
- `googleId`: string (optional, unique)
- `image`: string (optional)
- `role`: enum ["user", "admin"]
- `created_at`: Date (timestamp)
- `updated_at`: Date (timestamp)

### Data Relationships

- **One-to-Many**: User → Bookings (each booking belongs to a user)
- **One-to-Many**: User → Revenue (revenue records associated with users)
- **Configuration**: Settings collection stores application configuration

### Indexing Strategies

- `Booking` collection: indexes on `status`, `service_type`, `created_at`
- `User` collection: indexes on `email`, `googleId`
- `Revenue` collection: indexes on `completedDate`, `createdAt`

### Query Optimization Patterns

- Use of `.lean()` for read-only queries to improve performance
- Efficient pagination using `.skip()` and `.limit()`
- Selective field projection to reduce network overhead
- Aggregation pipelines for complex data transformations

<a name="admin-dashboard-requirements"></a>
## Admin Dashboard Requirements

### Current Implementation

The admin dashboard is partially implemented with the following features:

#### User Management
- Login page with email/password and Google OAuth
- Admin user creation via `/api/seed` endpoint
- Role-based access control (admin vs user)

#### Booking Management
- Full CRUD operations for bookings
- Filtering by status, service type, and search
- Sorting by date
- Pagination support
- Status updates via PATCH requests

#### Revenue Tracking
- Revenue listing and creation endpoints
- Aggregated statistics via `/api/stats`

### Required Enhancements

#### User Management Interface
- User list view with filtering and search
- User detail view
- User role assignment
- User status management (active/inactive)
- Password reset functionality

#### Booking Management System
- Advanced filtering by date range, location, and service type
- Bulk operations (bulk status update, export to CSV)
- Booking detail view with full history
- Calendar view for scheduling
- Notification system for new bookings

#### Revenue Tracking & Reporting
- Revenue charts and graphs using Recharts
- Monthly/yearly reports
- Revenue by service type breakdown
- Export functionality for financial reporting

#### Service Configuration Controls
- Service catalog management
- Pricing configuration
- Service area management
- Service description editing

#### Content Management Capabilities
- Page content editing
- FAQ management
- Testimonial management
- Gallery image management

#### Analytics & Statistics Dashboard
- Real-time booking statistics
- Conversion rate tracking
- Service popularity metrics
- Geographic distribution maps
- Performance metrics (response time, completion rate)

#### Configuration Settings Panel
- General settings (business hours, contact info)
- Email configuration
- SMS notification settings
- API key management
- Backup and restore functionality

<a name="email-integration-requirements"></a>
## Email Integration Requirements

### Current State

The project currently does not have email integration implemented. There are no email-related files or SMTP configuration in the codebase.

### Required Implementation

#### SMTP Configuration
- Environment variables for SMTP settings:
  - `SMTP_HOST`: SMTP server host
  - `SMTP_PORT`: SMTP server port
  - `SMTP_USER`: SMTP username
  - `SMTP_PASS`: SMTP password
  - `SMTP_FROM`: Default sender email address

#### Email Templates

##### Booking Confirmation Email
- Subject: "Your Kingdom Come Services Booking Confirmation"
- Content: Booking details, service information, contact information, next steps

##### Administrative Notification Email
- Subject: "New Booking Received - Kingdom Come Services"
- Content: Booking summary, customer information, action required

##### Password Reset Email
- Subject: "Password Reset Request - Kingdom Come Services"
- Content: Password reset link, security information, expiration notice

##### Contact Form Email
- Subject: "Contact Form Submission - Kingdom Come Services"
- Content: Contact form details, customer information, timestamp

#### Email Automation Workflows

##### Booking Confirmation Workflow
- Trigger: Booking creation
- Recipients: Customer email
- Content: Booking confirmation with reference number, service details, and contact information

##### Administrative Notification Workflow
- Trigger: Booking creation
- Recipients: Admin email addresses
- Content: New booking notification with summary and link to admin dashboard

##### Password Reset Workflow
- Trigger: Password reset request
- Recipients: User email
- Content: Password reset link with security information

##### Contact Form Workflow
- Trigger: Contact form submission
- Recipients: Admin email addresses
- Content: Contact form details with customer information

### Implementation Plan

1. **Add Nodemailer dependency**: `npm install nodemailer`
2. **Create email configuration**: `src/lib/email-config.ts`
3. **Implement email service**: `src/lib/email-service.ts`
4. **Create email templates**: `src/templates/` directory
5. **Integrate with booking API**: Add email sending to `app/api/bookings/route.ts`
6. **Integrate with auth API**: Add password reset emails to auth routes
7. **Add email notifications to admin dashboard**: Implement notification system

<a name="deployment-configuration"></a>
## Deployment Configuration

### Environment Variables

Required environment variables for production deployment:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?appName=<app-name>
MONGODB_DB=kingdomcluster
JWT_SECRET=your-jwt-secret-key
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=your-nextauth-secret
NEXT_PUBLIC_SITE_URL=https://your-domain.com
ADMIN_PASSWORD=your-admin-password
```

### Vercel Deployment

- Automatic deployment from GitHub repository
- Environment variables configured in Vercel dashboard
- Custom domain configuration
- SSL certificate management

### MongoDB Atlas Configuration

- Network Access: Allow access from anywhere (0.0.0.0/0) for Vercel deployment
- Database user permissions configured
- Connection string properly formatted

<a name="development-environment-setup"></a>
## Development Environment Setup

### Prerequisites
- Node.js v18.17.0 or later
- npm v9.6.7 or later
- MongoDB Atlas account

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd kingdom-services_Website
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   - Create `.env.local` file based on `.env.local.example`
   - Set MongoDB connection string
   - Configure JWT and NextAuth secrets

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Access the application**
   - Visit `http://localhost:3000` in your browser
   - Admin dashboard available at `http://localhost:3000/admin`

### Common Commands

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run start`: Start production server
- `npm run lint`: Run ESLint
- `npm run format`: Format code with Prettier

### Troubleshooting

- **MongoDB Connection Issues**: Verify connection string and network access settings in MongoDB Atlas
- **Authentication Issues**: Check JWT_SECRET and NEXTAUTH_SECRET environment variables
- **Email Issues**: Ensure SMTP configuration is properly set up
- **Performance Issues**: Check database indexing and query optimization

---

*Document generated on May 29, 2026*
