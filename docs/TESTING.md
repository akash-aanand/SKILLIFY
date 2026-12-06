# Skillify Manual End-to-End Verification Script

Use the demo accounts on `/login` (`ADMIN`: `159838` / `admin123`, `MANAGER`: `159834` / `manager123`, `EMPLOYEE`: `160122` / `user123`). All changes persist in `localStorage` under `skillify_store_v2` and propagate immediately across roles.

---

## Pre-Test Setup
1. Sign in as **Admin** (`159838`), open **Settings** (`/settings`) -> **Demo Data** tab -> click **Reset Demo Data** -> confirm.
2. Note baseline numbers:
   - Admin Dashboard: `Total Employees` = **58** (60 seeded users minus 2 pre-seeded `Inactive` users), `Skill Categories` = **7**, `Certification Categories` = **6**.
   - Manager Dashboard (`159834` Shreya Sinha): `Team Members` = **8**, `Active Certifications` = **7**, `Expiring Soon` = **3**, `Expired` = **2**, `Total Certs` (donut center) = **12**.

---

## Flow 1: Employee adds a certification -> Manager and Admin counts change
1. Sign in as **Employee** (`160122`, Tanisha Khandelwal — reports to Shreya Sinha).
2. Navigate to **Certifications** (`/certifications`) and click **Add Certification**.
3. Pick a suggestion chip from the catalogue (e.g., `AWS Certified Solutions Architect`), enter a credential ID, ensure Expiry Date is > 90 days from today (status = `Active`), and submit.
4. **Verify Employee:** `Active` count increments by 1 on `/certifications` and `Active Certificates` increments by 1 on `/dashboard`.
5. Sign out and sign in as **Manager** (`159834`, Shreya Sinha).
6. **Verify Manager:** On `/dashboard`, `Active Certifications` increases from **7** to **8** and the Certification Status donut center total increases from **12** to **13**. Clicking the `Active` slice opens `/team-certifications?status=Active` showing Tanisha's new certification.
7. Sign out and sign in as **Admin** (`159838`).
8. **Verify Admin:** Under Organization Analytics, `Certification Completion Rate` and `Certifications` reports reflect the new active certification.

---

## Flow 2: Admin sends a reminder -> Employee bell shows it
1. Signed in as **Admin** (`159838`), look at **Certification Expiry Monitoring** on `/dashboard`.
2. Locate Tanisha Khandelwal's expiring certification (`Microsoft Azure Fundamentals`) or click **View All** -> `/reports?type=certifications&status=Expiring%20Soon`.
3. Click **Send reminder** on Tanisha's expiring row on `/dashboard`.
4. **Verify Admin:** Toast confirms `"Reminder sent to Tanisha Khandelwal"` and the row displays `"Reminded <today's date>"`.
5. Sign out and sign in as **Employee** (`160122`).
6. **Verify Employee:** The top-right notification bell badge count increases by 1. Clicking the bell shows `"Certification Renewal Reminder"` with the sender's name and expiry date.

---

## Flow 3: Manager recommends training -> Employee sees it assigned
1. Sign in as **Manager** (`159834`).
2. On `/dashboard`, under **Recommended Training**, choose a course not yet recommended (or click **Recommend** on any course where eligible members remain).
3. In the **Recommend Training to Team** modal, select Tanisha Khandelwal (or **Select all**) and click **Confirm Recommendation**.
4. **Verify Manager:** Toast shows `"Recommended to N member(s)"`, the button updates to `"Recommended"`, and `Training In Progress` / assigned count updates after reload.
5. Sign out and sign in as **Employee** (`160122`).
6. **Verify Employee:**
   - Top-right bell shows `"Training Recommended"` notification.
   - Dashboard **Assigned Certifications** tab lists the newly recommended course at `0%` (`Not Started`).
   - Navigating to **Learning Path** (`/learning-path`) shows the course; clicking **Start** -> **Continue (+25%)** -> **Mark Complete** persists progress back to Manager's Team Members table.

---

## Flow 4: Admin deactivates a user -> counts drop, login blocked
1. Sign in as **Admin** (`159838`) and note `Total Employees` (**58**) and `Technology` department count.
2. Navigate to **Employees** (`/employees`), find `Tanisha Khandelwal` (`160122`) or another active Technology employee (e.g., `Smita Nibedita`, `159823`).
3. Click the **Deactivate** icon button -> confirm in the dialog.
4. **Verify Admin:** Navigating to `/dashboard` shows `Total Employees` dropped from **58** to **57**, and the `Technology` slice in Organization Analytics dropped by 1.
5. Sign in as **Manager** (`159834`): **Verify** `Team Members` dropped from **8** to **7** and the deactivated member is excluded from all team charts and tables.
6. Sign out and attempt to log in with the deactivated employee's ID (`159823` or `160122`).
7. **Verify Login Blocked:** Sign-in fails with `"Account is deactivated. Please contact HR/Admin."`.
8. (Optional) Sign back in as Admin and reactivate the user on `/employees` (`Status: Inactive` filter).

---

## Flow 5: Admin adds a category -> it appears in the employee form
1. Sign in as **Admin** (`159838`) and open **Skills** (`/categories`).
2. Under **Skill Categories**, click **Add Skill Category**, enter `Platform Engineering`, and save.
3. Also test deleting a category currently in use (e.g., `Programming Languages`) -> **Verify** deletion is blocked with an explicit error message showing usage count.
4. **Verify Admin Dashboard:** `Skill Categories` stat card increments from **7** to **8**, and `Platform Engineering` appears in the **Skills & Certification Categories** panel.
5. Sign out and sign in as **Employee** (`160122`).
6. Open **My Skills** (`/skills`) -> **Add New Skill** -> open the **Category** dropdown.
7. **Verify Employee:** `Platform Engineering` appears immediately in the dropdown.

---

## Flow 6: Changing the date range changes activity numbers
1. Sign in as **Manager** (`159834`) on `/dashboard`.
2. With **Activity Range** set to `Last 6 Months`, record the activity numbers (`+N joined`, `+N assigned`, `+N issued` on Certification Status).
3. Switch **Activity Range** to `Last 30 Days` and then `Last 12 Months`.
4. **Verify Manager:** Activity deltas (`+N joined`, `+N assigned`, `+N issued`) update immediately to reflect the selected window, while snapshot totals (`Team Members`, `Active Certifications`, `as of today`) remain accurate as of today.
5. Repeat as **Admin** (`159838`) on `/dashboard` (`+N in Last 30 Days` vs `+N in Last 12 Months` for new employees, categories, and certs issued).

---

## Flow 7: Admin edits role requirements -> skill gap results change
1. Sign in as **Employee** (`160122`), open **Skill Gap** (`/skill-gap`) with Target Role `Senior Frontend Developer`, and note `Overall Match Score` (**75%**, 3 Met, 1 Missing: `Azure`).
2. Sign out and sign in as **Admin** (`159838`).
3. Open **Settings** (`/settings`) -> **Role-Skill Mapping** tab -> select `Senior Frontend Developer`.
4. Add a new required skill (e.g., `Kubernetes` at `Advanced (75%)`) and click **Save Mapping**.
5. Sign out and sign in as **Employee** (`160122`) and open **Skill Gap** (`/skill-gap`).
6. **Verify Employee:** `Kubernetes` now appears in the table as `Missing`, and `Overall Match Score` drops from **75%** to **60%**. Clicking **Find Training** opens `/training?skill=Kubernetes`.
