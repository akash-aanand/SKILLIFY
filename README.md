# Skillify – Skills & Certification Tracker

**Tagline:** Learn • Track • Grow

A workforce-intelligence platform where employees record skills and certifications, managers monitor team readiness and close skill gaps, and HR/Admin governs organization-wide capabilities.

## Project Structure

```
Skillify/
  scripts/
    seed.js                  (Deterministic 60-user seeded PRNG generator)
    check-jsx-imports.py
  src/
    config/
      navigation.js          (Single source of truth for routes and sidebar items)
    components/
      Layout.jsx             (Sidebar + Navbar with role navigation, notifications, quick search)
      ProtectedRoute.jsx     (AppLayout + role guard redirecting unauthorized routes to /403)
      RecommendCourseModal.jsx
      ui/                    (Cards.jsx, FormInputs.jsx, Modal.jsx)
      charts/                (Reusable Recharts donut & bar wrappers)
    context/
      DataContext.jsx        (Subscribes to mockStore and triggers live cross-role re-renders)
      DateRangeContext.jsx   (30d / 3m / 6m / 12m activity range filter)
      AuthContext.jsx
      NotificationContext.jsx
    mocks/
      mockStore.js           (Single localStorage-backed store with subscribe/notify)
      mockService.js         (Async service layer over mockStore)
    pages/
      auth/                  (Login.jsx)
      dashboard/             (EmployeeDashboard.jsx, ManagerDashboard.jsx, AdminDashboard.jsx)
      skills/                (Skills.jsx, SkillGap.jsx, LearningPath.jsx, Training.jsx, Recommendations.jsx, Support.jsx)
      certifications/        (Certifications.jsx, Notifications.jsx)
      manager/               (MyTeam.jsx, TeamSkills.jsx, TeamCertifications.jsx)
      admin/                 (Employees.jsx, Categories.jsx, CertCatalogue.jsx, Reports.jsx, Settings.jsx)
      profile/               (Profile.jsx)
      errors/                (Forbidden.jsx, NotFound.jsx)
    services/
      api.js                 (Axios client + mock switcher)
    utils/
      selectors.js           (Pure, unit-testable selectors for dashboards & reports)
      helpers.js
      constants.js
  docs/
    API_CONTRACT.md
    TESTING.md
  .env.example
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

# 4. Lint & production build
npm run lint
npm run build
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:8080/api` | Backend API base URL |
| `VITE_USE_MOCK` | `true` | Use localStorage-backed mock store instead of remote backend |

## Demo Credentials

| Role | Employee ID | Email | Password |
|------|-------------|-------|----------|
| **ADMIN** | `159838` | `shreyasi.dey@skillify.com` | `admin123` |
| **MANAGER** | `159834` | `shreya.sinha@skillify.com` | `manager123` |
| **EMPLOYEE** | `160122` | `tanisha.k@skillify.com` | `user123` |

## Routes & Role Access

Generated from `src/config/navigation.js`:

- **Public / Error:** `/login`, `/403` (Forbidden), `*` (404 Not Found)
- **All Authenticated Roles:** `/dashboard`, `/profile`, `/notifications`
- **Employee (`EMPLOYEE`):** `/skills`, `/skill-gap`, `/certifications`, `/learning-path`, `/recommendations`, `/training`, `/support`
- **Manager (`MANAGER`):** `/my-team`, `/team-skills` (Heatmap, Expert Finder, Project Readiness), `/team-certifications`, `/training`
- **Admin (`ADMIN`):** `/employees`, `/categories` (Skills & Certification Categories), `/cert-catalogue`, `/training` (Course Catalogue CRUD), `/reports` (CSV export), `/settings` (Alert Rules, Role-Skill Mapping, Demo Data Reset)

Unauthorized role access redirects to `/403`. Deactivated (`Inactive`) accounts are blocked from logging in and excluded from every count, team list, and chart.

## Shared Data Model (`mockStore` + `selectors.js`)

- `users`: `{ id, name, email, department, designation, role, managerId, status, createdAt }`
- `skillCategories` & `certCategories`: `{ id, name, createdAt }`
- `certCatalogue`: `{ id, name, provider, validityMonths, categoryId }`
- `skills`: `{ id, userId, name, categoryId, level (25|50|75|100), yearsExp, lastUsed, notes, createdAt }`
- `certifications`: `{ id, userId, name, issuer, categoryId, credentialId, issueDate, expiryDate, proofUrl, lastReminderAt, createdAt }` — status (`Active`, `Expiring Soon`, `Expired`) is never stored and always computed by `certStatus(cert, today)`.
- `courses`: `{ id, title, provider, level, duration, skillName, linkedCert, description, url }`
- `assignments`: `{ id, courseId, userId, assignedBy, status (NotStarted|InProgress|Completed), progress, assignedAt }`
- `notifications`: `{ id, userId, type, title, body, link, read, createdAt }`
- `roleRequirements`: `{ [designationOrRole]: [{ skillName, requiredLevel }] }`
- `alertRules`: `{ reminderDays: [90, 60, 30], enabled: true }`
- `supportTickets`: `{ id, userId, subject, category, priority, description, status, createdAt }`

## How to Switch from Mock to Real Backend

1. Set `VITE_USE_MOCK=false` and `VITE_API_URL` in `.env`.
2. Implement the REST endpoints documented in `docs/API_CONTRACT.md`.
3. Requests automatically attach the JWT bearer token from `localStorage`.
