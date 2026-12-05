# Skillify – Skills & Certification Tracker

**Tagline:** Learn • Track • Grow

A workforce-intelligence platform where employees record skills and certifications, managers see team gaps, and HR/Admin monitors organisation-wide readiness.

## Project Structure

```
skillify-frontend/
  public/
  src/
    assets/
    components/  (Navbar.jsx, Sidebar.jsx, ProtectedRoute.jsx, AppLayout.jsx, ui/..., charts/...)
    pages/
      auth/ (Login.jsx, Register.jsx)
      profile/ (Profile.jsx)
      skills/ (Skills.jsx, SkillGap.jsx, Training.jsx, LearningPath.jsx, Recommendations.jsx)
      certifications/ (Certifications.jsx, ExpiryTracking.jsx, Notifications.jsx)
      dashboard/ (EmployeeDashboard.jsx, ManagerDashboard.jsx, AdminDashboard.jsx)
      manager/ (MyTeam.jsx, Heatmap.jsx, ExpertFinder.jsx, ProjectReadiness.jsx)
      admin/ (Employees.jsx, Categories.jsx, CertCatalogue.jsx, RoleSkillMapping.jsx, AlertRules.jsx, Reports.jsx, Settings.jsx)
      errors/ (NotFound.jsx, Forbidden.jsx)
    context/  hooks/  services/  mocks/  utils/ (date helpers, status calculators, validators, constants)
    App.jsx  main.jsx  index.css
  docs/API_CONTRACT.md
  .env.example  README.md
```

## Setup & Running

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Ensure VITE_USE_MOCK=true for local development with mock data

# 3. Start development server
npm run dev
# Vite will start at http://localhost:5173
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:8080/api` | Backend API base URL |
| `VITE_USE_MOCK` | `true` | Use mock data (localStorage) instead of real backend |

## Demo Credentials

Three demo accounts are available for testing all role-based features:

| Role | Employee ID | Password |
|------|-------------|----------|
| **ADMIN** | `159838` | `admin123` |
| **MANAGER** | `159834` | `manager123` |
| **EMPLOYEE** | `160122` | `user123` |

## How to Switch from Mock to Real Backend

1. Change `VITE_USE_MOCK` from `true` to `false` in your `.env` file
2. Ensure your Spring Boot backend is running at the configured `VITE_API_URL`
3. The app will automatically switch to live API calls using axios with JWT bearer tokens

**Backend endpoints expected when not using mock:**

| Path | Method | Description |
|------|--------|-------------|
| `/api/auth/login` | POST | Authenticate user |
| `/api/auth/register` | POST | Register new user |
| `/api/profile/:id` | GET/PUT | Profile management |
| `/api/skills` | GET/POST/PUT/DELETE | Skills CRUD |
| `/api/certifications` | GET/POST/PUT/DELETE | Certifications CRUD |
| `/api/training/courses` | GET | Training catalogue |
| `/api/notifications` | GET/POST | Notifications |
| `/api/admin/employees` | GET/PUT | Admin employee management |

## Technology Stack

- **Frontend:** React 18 + Vite, JavaScript (JSX)
- **Routing:** React Router v6 (nested routes, protected routes, role-based routes)
- **Styling:** Tailwind CSS with custom enterprise-grade theme tokens
- **Charts:** Recharts (donut, bar, progress)
- **Icons:** lucide-react
- **API Calls:** axios with interceptor for JWT auth
- **Forms:** react-hook-form + zod for validation
- **Notifications:** react-hot-toast
- **State Management:** Context API (AuthContext, NotificationContext)

## Design System

**Color Tokens:**
- Primary: `#0F4A28` - `#F0FAF2` (green palette)
- Sidebar: `#1B2B27` (dark)
- Ink: `#0F1A14` (headings)
- Muted: `#5B6B63`
- Border: `#E4EBE6`
- Page: `#F7FAF8`

**Status Colors:**
- Success (Active/On Track): `#10B981`
- Warning (Expiring Soon): `#F59E0B`
- Danger (Expired/Needs Support): `#EF4444`
- Info (Learning): `#3B82F6`

**Components Reused Across Pages:**
- Button (primary/secondary/ghost/danger, loading state)
- Input, Select, Textarea, FileUpload
- Modal, ConfirmDialog
- Card, StatCard
- Badge/StatusPill
- ProgressBar
- DataTable (search, sort, filter, pagination)
- Tabs, EmptyState, Skeleton loaders, Spinner
- Toast, Avatar, PageHeader, Breadcrumbs

## Role-Based Navigation

### Employee Dashboard ("Welcome Back, {name} 👋")
- Green alert banner showing certifications expiring this quarter
- 4 stat cards: Skills Recorded, Active Certificates, Learning Goal Complete, New Certifications Suggested
- Tabs: Assigned Certifications | My Certifications | Recommended Learning
- Bottom summary strip: Total Skills, Active Certifications, In Progress, Skill Score %

### Manager/Team Lead Dashboard ("Monitor team skills, identify gaps, track certifications and recommend training.")
- Date-range select (Last 6 Months etc.)
- Stat cards: Team Members, Active Certifications (N expiring soon), Skill Gaps, Training In Progress
- Team Skills Overview (horizontal progress bars)
- Certification Status donut (Active / Expiring Soon / Expired)
- Skill Gap Analysis ranked list
- Team Members table with View All

### Admin/HR Dashboard ("Manage employee records, skills and certifications, and monitor organization-wide skill data.")
- Stat cards: Total Employees, Skill Categories, Certification Categories, Certifications Expiring Soon
- Employee Management table with add/edit/deactivate
- Skills & Certification Categories panel with tabs
- Certification Expiry Monitoring table with Send reminder action
- Organization Analytics: Employee distribution by department, Certification completion rate, Top skill categories
- Reports page (filters + export to CSV)

## Mock Data

The application includes seed data with 11 employees seeded with realistic data:
- **Admin:** Shreyasi Dey (159838)
- **Manager:** Shreya Sinha (159834)
- **Employees:** 10 others across Technology, Consulting, Operations departments

Certifications seeded include: Microsoft Azure Fundamentals, AI-900, Power BI Data Analyst, AZ-104, AWS SAA, PMP, Cisco CCNA with varied expiry dates (some expired, some active, some expiring soon).

Skills seeded include: Java, React, SQL, Python, Azure, Docker, Kubernetes with various proficiency levels.

## Accessibility

- Focus rings on all interactive elements
- Keyboard-friendly modals (Esc to close, Tab navigation)
- Screen reader compatible labels
- Color contrast meets WCAG AA standards
- Responsive design: desktop, tablet, and mobile (sidebar collapses to drawer with hamburger)

## Code Quality

- All forms validate (required fields, email format, password rules, date logic, file type/size)
- Full CRUD works end-to-end against mock data
- Confirm dialogs for all delete operations
- Loading, empty, and error states on every data view
- No console errors or warnings
- Clean, commented, componentised code
- README documents setup, env variables, demo credentials, folder guide, and how to switch from mock to real backend

## License

Internal use - Workforce Intelligence Platform