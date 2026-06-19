# 📊 ShiftSync Pro — Real Dataset (from Employee_Schedule.xlsx)

This SQL file converts your uploaded **Employee_Schedule.xlsx** into test data
that matches ShiftSync Pro's database schema exactly.

---

## What Was in Your Excel File

| Sheet | Content |
|-------|---------|
| **Availability** | 36 employees, their weekly availability (Sun–Sat), group code (a/b/c/d), special skill flag, min/max weekly hours |
| **Demand** | How many people are needed per group per day |
| **Details** | Legend/instructions sheet (not data) |

---

## How It Was Converted

| Excel Concept | Mapped To ShiftSync Field |
|----------------|---------------------------|
| Employee `Name` | `employees.name` (+ auto-generated email/phone) |
| Group code `a`/`b` | `shift_type = MORNING` / `AFTERNOON` |
| Group code `c`/`d` | `shift_type = NIGHT` |
| `Start time` per group | `shifts.start_time` / `end_time` |
| Day = `A` (Available) | A `shifts` row created for that date |
| Day = `NW` (No Work) or blank | No shift created |
| Week (Sun–Sat) | Mapped to **June 15 – June 21, 2025** |
| Past dates (before Jun 19) | `shifts.status = COMPLETED` + matching `attendance` row (~88% present, rest ABSENT) |
| Future dates (Jun 19–21) | `shifts.status = SCHEDULED`, no attendance yet |
| 8 random employees | Sample `leave_requests` (mix of PENDING/APPROVED/REJECTED) |

All 36 employees were created with role `EMPLOYEE`, login password **`pass123`** for everyone, email pattern `firstname@shiftsync.com` (e.g. `blanche@shiftsync.com`).

---

## How To Load It

### Step 1 — Start your backend once
This lets Hibernate auto-create the tables (`employees`, `shifts`, `leave_requests`, `attendance`).
```bash
cd backend
mvn spring-boot:run
```
Wait until you see `Started ShiftSyncProApplication`, then stop it (Ctrl+C) — or leave it running, doesn't matter.

### Step 2 — Run the SQL file
```bash
mysql -u root -p shiftsync_db < shiftsync-real-dataset.sql
```
This **deletes** any previous demo employees (id > 2) and shifts/leaves/attendance, then inserts the real dataset.

> Your original `admin@shiftsync.com` (id=1) and `manager@shiftsync.com` (id=2) accounts from `DataSeeder` are preserved.

### Step 3 — Start the app and log in
```bash
mvn spring-boot:run        # backend
npm run dev                 # frontend
```

---

## Test Logins

| Role | Email | Password |
|------|-------|----------|
| ADMIN | admin@shiftsync.com | admin123 |
| MANAGER | manager@shiftsync.com | manager123 |
| EMPLOYEE (any of the 36) | e.g. `blanche@shiftsync.com`, `dexter@shiftsync.com`, `fonda@shiftsync.com` | `pass123` |

Full list of employee emails = `firstname@shiftsync.com` for every name in your original Availability sheet (Blanche, Doris, Jerrod, Geraldo, Frank, Magaret, Ivory, Kiersten, Carleen, Ozie, Kira, Linette, Mose, Ivy, Loriann, Lanette, Vivian, Shanice, Janis, Reena, Dexter, Fumiko, Verona, Maribel, Annett, Keli, Charolette, Phung, Jennifer, Imelda, Elmo, Emile, Lonny, Maia, Faye, Fonda).

---

## What You Can Now Test

- **Dashboard** → real shift counts and charts from 36 employees
- **Employees page** → 36 real employees across 4 departments (Operations, Customer Support, Engineering, Security)
- **Shifts page** → filter by employee/date, see MORNING/AFTERNOON/NIGHT spread, try conflict-check on someone with back-to-back shifts
- **Attendance page** → real present/absent mix, monthly-style data to explore
- **Leaves page** → 8 pre-loaded requests in PENDING/APPROVED/REJECTED states — try approving a PENDING one as MANAGER
- **Reports page** → generate a monthly report for any of the 36 employees

---

## Notes / Limitations

- Your Excel only had a **single week's** availability (Sun–Sat), so shifts only span **June 15–21, 2025**. For a full month report, you'd want more weeks of data — happy to generate more weeks if needed.
- The "Special Skill" and "Demand per group" columns from your sheet aren't represented in ShiftSync Pro's current schema (no skill or staffing-demand tables) — only used to decide attendance realism. Let me know if you want those added as real features.
