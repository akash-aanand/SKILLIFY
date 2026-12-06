# API Contract - SKILLIFY Backend REST Services

This document defines the REST API contract between the **Skillify Frontend** and the **Backend Service**.

> **Note:** Endpoints marked **(to be confirmed with backend team)** represent new capabilities introduced in the upgraded Skillify platform and currently served by the localStorage-backed mock store (`src/mocks/mockStore.js`).

## Base URL
`http://localhost:8080/api`

---

## 1. Authentication Endpoints

### `POST /auth/login`
Authenticates an active employee using their ID/Email and password. Deactivated (`Inactive`) accounts return `403 Forbidden`.

- **Request Body:**
  ```json
  {
    "identifier": "159838",
    "password": "user123"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "token": "jwt-bearer-token-string",
    "user": {
      "id": "159838",
      "name": "Shreyasi Dey",
      "email": "shreyasi.dey@skillify.com",
      "role": "ADMIN",
      "department": "Others",
      "designation": "HR Director & Admin",
      "managerId": null,
      "status": "Active",
      "createdAt": "2026-01-01"
    }
  }
  ```

### `POST /auth/register`
Registers a new employee account with default `EMPLOYEE` role and `Active` status.

---

## 2. Dashboard Summaries *(to be confirmed with backend team)*

### `GET /dashboard/manager?managerId={id}&range={30d|3m|6m|12m}` *(to be confirmed with backend team)*
Returns computed snapshot metrics (`teamMembers`, `activeCerts`, `expiringSoonCerts`, `expiredCerts`, `skillGaps`, `trainingInProgress`) and range-filtered activity counts (`newMembersInRange`, `certsIssuedInRange`, `trainingsStartedInRange`).

### `GET /dashboard/admin?range={30d|3m|6m|12m}` *(to be confirmed with backend team)*
Returns organization stats excluding `Inactive` users, including `departmentDistribution`, `certCompletionRate`, `topSkillCategories`, and `expiringCerts`.

---

## 3. Skills Endpoints

### `GET /skills`
Retrieves skills (`?userId=` optional). Uses numeric `level` (`25` Beginner, `50` Intermediate, `75` Advanced, `100` Expert) and `categoryId`.

### `POST /skills` | `PUT /skills/:id` | `DELETE /skills/:id`
Creates, updates, or removes an employee skill record.

---

## 4. Certifications & Reminders Endpoints

### `GET /certifications`
Retrieves certifications (`?userId=` optional). Note: `status` (`Active`, `Expiring Soon`, `Expired`) is computed dynamically from `expiryDate` and never persisted.

### `POST /certifications` | `PUT /certifications/:id` | `DELETE /certifications/:id`
Creates, updates, or deletes a certification record.

### `POST /certifications/:id/remind` *(to be confirmed with backend team)*
Sends a renewal reminder notification to the certification owner and stamps `lastReminderAt`.
- **Request Body:** `{ "senderName": "Shreyasi Dey" }`
- **Response (200 OK):** Updated certification record with `lastReminderAt`.

---

## 5. Training Courses & Assignments *(to be confirmed with backend team)*

### `GET /training/courses`
Lists enterprise training courses (`{ id, title, provider, level, duration, skillName, linkedCert, description, url }`).

### `POST /training/courses` | `PUT /training/courses/:id` | `DELETE /training/courses/:id` *(to be confirmed with backend team)*
Admin course catalogue management endpoints.

### `GET /assignments?userId={id}` *(to be confirmed with backend team)*
Lists training assignments (`{ id, courseId, userId, assignedBy, status, progress, assignedAt }`).

### `POST /assignments` *(to be confirmed with backend team)*
Self-enrolls an employee in a course (`{ courseId, userId }`).

### `POST /assignments/recommend` *(to be confirmed with backend team)*
Manager recommends a course to one or more direct reports, skipping duplicate active assignments and creating one notification per newly assigned member.
- **Request Body:** `{ "courseId": "tr1", "userIds": ["160122", "159823"], "assignedBy": "159834" }`
- **Response (200 OK):** `{ "addedCount": 2, "skippedCount": 0, "assignments": [...] }`

### `PUT /assignments/:id` *(to be confirmed with backend team)*
Updates assignment progress (`0-100`) and automatically derives status (`NotStarted` / `InProgress` / `Completed`).

---

## 6. Employees & Notifications

### `GET /admin/employees` | `POST /admin/employees` | `PUT /admin/employees/:id`
Lists, creates, or updates employee records.

### `PUT /admin/employees/:id/status`
Activates or deactivates an employee (`{ "status": "Active" | "Inactive" }`). Inactive users are excluded from counts/analytics and blocked on login.

### `GET /notifications?userId={id}` | `PUT /notifications/:id/read` | `PUT /notifications/read-all`
Fetches user notifications (`{ id, userId, type, title, body, link, read, createdAt }`) and updates read state.

---

## 7. Categories, Certification Catalogue, Reports & Settings *(to be confirmed with backend team)*

### `GET /admin/categories` | `POST /admin/categories` | `PUT /admin/categories/:id` | `DELETE /admin/categories/:id` *(to be confirmed with backend team)*
Manages `skillCategories` and `certCategories`. `DELETE` returns `409 Conflict` if the category is referenced by any skill, certification, or catalogue item.

### `GET /admin/cert-catalogue` | `POST /admin/cert-catalogue` | `PUT /admin/cert-catalogue/:id` | `DELETE /admin/cert-catalogue/:id` *(to be confirmed with backend team)*
Manages approved certification templates (`{ id, name, provider, validityMonths, categoryId }`).

### `GET /admin/reports?type={employees|certifications|skills|training}&department={dept}&range={range}&status={status}` *(to be confirmed with backend team)*
Returns filtered reporting datasets for preview and CSV export.

### `GET /admin/role-requirements` | `PUT /admin/role-requirements/:roleKey` | `DELETE /admin/role-requirements/:roleKey` *(to be confirmed with backend team)*
Manages role/designation skill benchmarks (`[{ skillName, requiredLevel }]`).

### `GET /admin/alert-rules` | `PUT /admin/alert-rules` *(to be confirmed with backend team)*
Manages certification expiry reminder schedule (`{ reminderDays: [90, 60, 30], enabled: true }`).

### `POST /support/tickets` *(to be confirmed with backend team)*
Submits an employee support request and dispatches a notification to active Admin users.
