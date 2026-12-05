# Skillify Architecture & Codebase Audit Report

## 1. Component Inventory

| File Path | Component Name | Purpose | Props | Used In | Role Access |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `src/App.jsx` | `App` & `DashboardSwitcher` | Main router, auth provider wrapper & role-based dashboard router | None | `main.jsx` | All Roles |
| `src/components/ProtectedRoute.jsx` | `AppLayout` & `ProtectedRoute` | Shell layout with sidebar/navbar & role-based route guards | `allowedRoles` | `App.jsx` | All Roles |
| `src/components/Layout.jsx` | `Sidebar`, `Navbar`, `SidebarItem` | Collapsible dark sidebar, top navbar, notifications & profile dropdowns | `collapsed`, `setCollapsed`, `mobileOpen`, `onMenuClick`, `onNavigate` | `ProtectedRoute.jsx` | All Roles |
| `src/components/ui/Cards.jsx` | `Card`, `StatCard`, `StatusPill`, `ProgressBar` | Reusable card containers, metrics tiles, status badges, progress bars | `title`, `action`, `value`, `icon`, `delta`, `status`, `progress`, etc. | Multiple pages | All Roles |
| `src/components/ui/FormInputs.jsx` | `Button`, `Input`, `Select`, `Textarea`, `FileUpload` | Form controls with validation error display and drag-and-drop file upload | `label`, `error`, `type`, `loading`, `accept`, `maxSizeMB`, etc. | Auth, Skills, Certs, Profile, Admin | All Roles |
| `src/components/ui/Modal.jsx` | `Modal`, `ConfirmDialog` | Accessible popup modals and delete confirmation dialogs | `isOpen`, `onClose`, `title`, `onConfirm`, `confirmText`, `maxWidth` | Skills, Certs, Employees, Password | All Roles |
| `src/pages/auth/Login.jsx` | `Login` | Split-layout login form with demo credentials chips and Zod validation | None | `App.jsx` | Public |
| `src/pages/profile/Profile.jsx` | `Profile` | User profile management, avatar file upload, personal info edit, password change | None | `App.jsx` | All Roles |
| `src/pages/dashboard/EmployeeDashboard.jsx` | `EmployeeDashboard` | Employee home with alert banner, stat cards, cert tabs and skills summary | None | `App.jsx` | EMPLOYEE |
| `src/pages/dashboard/ManagerDashboard.jsx` | `ManagerDashboard` | Team lead overview, team skills, certification donut, skill gap analysis, team table | None | `App.jsx` | MANAGER, ADMIN |
| `src/pages/dashboard/AdminDashboard.jsx` | `AdminDashboard` | HR/Admin analytics, employee distribution, cert completion rate, expiry monitoring | None | `App.jsx` | ADMIN |
| `src/pages/skills/Skills.jsx` | `Skills` | Employee skills inventory CRUD, search, category filter, proficiency selector | None | `App.jsx` | EMPLOYEE |
| `src/pages/skills/SkillGap.jsx` | `SkillGap` | Role-based skill gap comparison table and match score | None | `App.jsx` | EMPLOYEE |
| `src/pages/skills/Training.jsx` | `Training` | Enterprise training course catalogue with duration, level, and enrollment | None | `App.jsx` | EMPLOYEE, MANAGER |
| `src/pages/skills/Recommendations.jsx` | `Recommendations` | AI/Manager curated certification recommendations with match scores | None | `App.jsx` | EMPLOYEE |
| `src/pages/certifications/Certifications.jsx` | `Certifications` | Certification listing (grid/list toggle), search/filter, CRUD modal with proof upload | None | `App.jsx` | EMPLOYEE |
| `src/pages/certifications/Notifications.jsx` | `NotificationsPage` | Full-page notifications center with date hierarchy grouping and mark-as-read | None | `App.jsx` | All Roles |
| `src/pages/manager/MyTeam.jsx` | `MyTeam` | Team roster, member metrics, skill match scores, quick actions | None | `App.jsx` | MANAGER |
| `src/pages/admin/Employees.jsx` | `Employees` | Employee management table, add/edit/deactivate CRUD operations, CSV export | None | `App.jsx` | ADMIN |

---

## 2. Dashboard Breakdown

### A. EmployeeDashboard (`src/pages/dashboard/EmployeeDashboard.jsx`)
- **Certifications Expiring Alert Banner:** (a) Data: computed from `certificationService.getCertifications(user.id)`, (b) Date-range filter: No, (c) Click: links to `/certifications`, (d) States: Loading (spinner), Empty (hidden), Error (toast error).
- **4 Stat Cards (Skills Recorded, Active Certificates, Learning Goal %, New Suggestions):** (a) Data: computed from fetched skills, certs, and courses, (b) Date-range filter: No, (c) Click: static metric tiles, (d) States: Loading (skeleton), Empty (shows 0), Error (handled).
- **Tabs (Assigned Certifications, My Certifications, Recommended Learning):** (a) Data: mock backend `certificationService` and `trainingService`, (b) Date-range filter: No, (c) Click: switches active tab and renders corresponding card grid, (d) States: Loading (skeleton), Empty (dashed empty state with icon), Error (handled).
- **Skill Summary Sidebar:** (a) Data: `skillService.getSkills(user.id)`, (b) Date-range filter: No, (c) Click: "View All Skills" navigates to `/skills`, (d) States: Loading, Empty, Error handled.

### B. ManagerDashboard (`src/pages/dashboard/ManagerDashboard.jsx`)
- **4 Stat Cards (Team Members, Active Certifications, Skill Gaps, Training In Progress):** (a) Data: aggregated from `adminService.getAllEmployees()` and `certificationService.getCertifications()`, (b) Date-range filter: Dropdown present ("Last 6 Months") but does not dynamically re-query data, (c) Click: static metric display, (d) States: Loading, Empty (0 values), Error handled.
- **Team Skills Overview (Horizontal Progress Bars):** (a) Data: hardcoded mock array (`teamSkills`), (b) Date-range filter: No, (c) Click: static view, (d) States: No loading/error states.
- **Certification Status (Donut Chart via Recharts):** (a) Data: computed from team certifications (`Active`, `Expiring Soon`, `Expired`), (b) Date-range filter: No, (c) Click: tooltip hover data inspection, (d) States: No loading/error states.
- **Skill Gap Analysis (Numbered list):** (a) Data: hardcoded mock array (`skillGaps`), (b) Date-range filter: No, (c) Click: static view, (d) States: No loading/error states.
- **Team Members Table:** (a) Data: `adminService.getAllEmployees()` filtered by manager domain, (b) Date-range filter: No, (c) Click: row actions & "View All" link, (d) States: Loading handled, Empty table state, Error handled.
- **Recommended Training & Recommend Buttons:** (a) Data: `trainingService.getCourses()`, (b) Date-range filter: No, (c) Click: triggers toast confirmation ("Recommended to team member!"), (d) States: Loading handled, Empty state handled.

### C. AdminDashboard (`src/pages/dashboard/AdminDashboard.jsx`)
- **4 Stat Cards (Total Employees, Skill Categories, Certification Categories, Certifications Expiring Soon):** (a) Data: fetched via `adminService.getAllEmployees()` combined with mock category counters, (b) Date-range filter: Dropdown present ("Last 6 Months") but non-functional, (c) Click: static metric display, (d) States: Loading, Empty, Error handled.
- **Employee Management, Categories & Expiry Monitoring Tables:** (a) Data: `adminService.getAllEmployees()` and certification services, (b) Date-range filter: No, (c) Click: view details / view all, (d) States: Loading handled, Empty state handled.
- **Organization Analytics (Department Donut, Completion Rate Donut, Top Skill Bars via Recharts):** (a) Data: derived from mock analytics constants, (b) Date-range filter: No, (c) Click: hover tooltips, (d) States: Static chart rendering.

---

## 3. Data Flow

- **Architecture:** The application utilizes a hybrid local store model. `src/mocks/mockService.js` acts as an in-memory repository backed by `localStorage` (`skillify_employees`, `skillify_skills`, `skillify_certifications`, `skillify_notifications`, etc.).
- **Cross-Role Propagation:** 
  - **Yes, mutations propagate across roles.** If an employee adds a certification or skill via `certificationService.addCertification` or `skillService.addSkill`, the data is written directly to `localStorage` through `mockService.js`. 
  - When a Manager or Admin views their team metrics or employee records (`adminService.getAllEmployees()` or `certificationService.getCertifications()`), the shared store returns the updated dataset.
- **Exception:** Aggregated charts (such as department distribution percentages or static team skill gaps in ManagerDashboard) use fallback constants that do not dynamically recalculate on every CRUD operation unless fetched through the corresponding service method.

---

## 4. Routes and Roles

| Route Path | Allowed Roles | Sidebar Link Status | Notes |
| :--- | :--- | :--- | :--- |
| `/login` | Public | N/A | Split layout, demo chips |
| `/dashboard` | `EMPLOYEE`, `MANAGER`, `ADMIN` | Active (Home/Dashboard) | Dynamically routed via `DashboardSwitcher` |
| `/skills` | `EMPLOYEE` | Active (My Skills) | Full CRUD for employee skills |
| `/skill-gap` | `EMPLOYEE` | Active (via links) | Role-based skill gap analysis |
| `/certifications` | `EMPLOYEE` | Active (Certifications) | CRUD with proof file upload |
| `/learning-path` | `EMPLOYEE` | Active (Learning Path) | Renders `ComingSoon` placeholder |
| `/recommendations` | `EMPLOYEE` | Active (Recommendations) | AI/Manager recommendations |
| `/support` | `EMPLOYEE` | Active (Support) | Renders `ComingSoon` placeholder |
| `/my-team` | `MANAGER` | Active (My Team) | Team member roster |
| `/team-skills` | `MANAGER` | Active (Skills) | Renders `ComingSoon` placeholder |
| `/team-certifications` | `MANAGER` | Active (Certifications) | Renders `ComingSoon` placeholder |
| `/training` | `MANAGER` | Active (Training) | Training course catalogue |
| `/employees` | `ADMIN` | Active (Employees) | Full employee management CRUD + CSV export |
| `/categories` | `ADMIN` | Active (Skills) | Renders `ComingSoon` placeholder |
| `/cert-catalogue` | `ADMIN` | Active (Certifications) | Renders `ComingSoon` placeholder |
| `/reports` | `ADMIN` | Active (Reports) | Renders `ComingSoon` placeholder |
| `/settings` | `ADMIN` | Active (Settings) | Renders `ComingSoon` placeholder |
| `/profile` | All Roles | Active (Profile) | User profile, avatar upload, password change |
| `/notifications` | All Roles | Active (Bell icon dropdown) | Full notifications center with date hierarchy |

---

## 5. Problems & Technical Debt

1. **Placeholder Routes:** Sidebar links such as `/learning-path`, `/support`, `/team-skills`, `/categories`, `/reports`, and `/settings` currently render the generic `ComingSoon` component instead of fully implemented pages.
2. **Non-functional Date Filters:** The date-range dropdowns ("Last 6 Months") on the Manager and Admin dashboards are UI-only and do not filter underlying dataset dates.
3. **Hardcoded Chart Data:** Several charts (such as department distribution and skill category horizontal bars) rely on static array constants rather than aggregating live `localStorage` employee and skill records.
4. **Console Warnings:** Recharts responsiveness warnings can occur in flex/grid containers when parent width is unconstrained before initial mount.
5. **Accessibility:** Some icon-only buttons lack explicit `aria-label` attributes for screen readers.

---

## 6. Gap List versus Reference Screenshots

| Widget / Section | Reference Image | Current Status | Notes / What is Needed |
| :--- | :--- | :--- | :--- |
| **Manager Stat Cards (8, 12, 5, 6)** | Manager Dashboard | **Present** | Fully matches metrics and icons |
| **Team Skills Overview Progress Bars** | Manager Dashboard | **Present** | Java, React, SQL, Python, Azure bars rendered correctly |
| **Certification Status Donut Chart** | Manager Dashboard | **Present** | Recharts donut chart with active/expiring/expired legend |
| **Skill Gap Analysis Numbered List** | Manager Dashboard | **Present** | Numbered badges 1-5 with gap topics |
| **Team Members Table** | Manager Dashboard | **Present** | Name, skills, cert count, progress bar, status pill |
| **Recommended Training List** | Manager Dashboard | **Present** | Course cards with provider, level, and functional "Recommend" button |
| **Admin Stat Cards (120, 25, 18, 7)** | Admin Dashboard | **Present** | Total employees, skill categories, cert categories, expiring soon |
| **Employee Management Table** | Admin Dashboard | **Present** | Name, department, role, status pills |
| **Skills & Cert Categories Panel** | Admin Dashboard | **Present** | Tabbed switcher with category counts |
| **Cert Expiry Monitoring Table** | Admin Dashboard | **Present** | Employee, cert, expiry date, status |
| **Organization Analytics (3 Charts)** | Admin Dashboard | **Present** | Dept distribution donut, completion rate donut, top skills bar chart |

---

## 7. Prioritised Fix List

1. **Replace ComingSoon Placeholders (Medium Priority):** Implement fully working pages for `/categories`, `/reports`, `/settings`, and `/learning-path` to eliminate placeholder gaps.
   - *Files to change:* `src/App.jsx`, new pages in `src/pages/admin/` and `src/pages/skills/`.
2. **Dynamic Date-Range Filtering (Low Priority):** Connect the "Last 6 Months" dropdown filter on Manager and Admin dashboards to actually filter dataset queries by date.
   - *Files to change:* `ManagerDashboard.jsx`, `AdminDashboard.jsx`.
3. **Live Analytics Aggregation (Low Priority):** Replace hardcoded chart data arrays in `AdminDashboard.jsx` with dynamic aggregation over `adminService.getAllEmployees()` and `skillService.getSkills()`.
   - *Files to change:* `src/pages/dashboard/AdminDashboard.jsx`.
