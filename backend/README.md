# 🕐 ShiftSync Pro — Employee Shift Management System

A production-style Spring Boot REST API for managing employee shifts, leaves, and attendance — built with custom Data Structure implementations.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Language | Java 17 |
| Framework | Spring Boot 3.2 |
| Security | Spring Security (Session-based) |
| Database | MySQL |
| ORM | Spring Data JPA / Hibernate |
| Build Tool | Maven |
| API Docs | Swagger UI (Springdoc OpenAPI) |

---

## 📁 Project Structure

```
shiftsync-pro/
├── src/main/java/com/shiftsync/
│   ├── ShiftSyncProApplication.java
│   ├── config/
│   │   ├── SecurityConfig.java          ← Spring Security setup
│   │   ├── CustomUserDetailsService.java ← Auth provider
│   │   └── DataSeeder.java              ← Default users on startup
│   ├── controller/
│   │   ├── EmployeeController.java
│   │   ├── ShiftController.java
│   │   ├── LeaveRequestController.java
│   │   └── AttendanceController.java
│   ├── service/
│   │   ├── EmployeeService.java
│   │   ├── ShiftService.java
│   │   ├── LeaveRequestService.java
│   │   └── AttendanceService.java
│   ├── datastructures/              ← Custom DSA implementations
│   │   ├── EmployeeCache.java       ← HashMap for O(1) lookup
│   │   ├── ShiftDoublyLinkedList.java ← Doubly LL for shift traversal
│   │   ├── LeaveRequestQueue.java   ← Singly LL as FIFO queue
│   │   └── ShiftRotationList.java   ← Circular LL for shift rotation
│   ├── model/
│   ├── repository/
│   ├── dto/
│   └── exception/
└── src/main/resources/
    └── application.properties
```

---

## 🔐 Roles & Access

| Role | Access |
|------|--------|
| `ADMIN` | Full access — create/delete employees, all operations |
| `MANAGER` | Shifts, attendance, leave approval |
| `EMPLOYEE` | View own shifts, apply leave, check-in/out |

### Default Login Credentials (auto-created on startup)

| Role | Email | Password |
|------|-------|----------|
| ADMIN | admin@shiftsync.com | admin123 |
| MANAGER | manager@shiftsync.com | manager123 |
| EMPLOYEE | emp@shiftsync.com | emp123 |

---

## 🧠 Data Structures Used

### 1. HashMap — `EmployeeCache`
- **Where:** `EmployeeService`
- **Why:** O(1) employee lookup by ID/email during shift scheduling, avoiding repeated DB calls
- Dual map: `cacheById` and `cacheByEmail`

### 2. Doubly Linked List — `ShiftDoublyLinkedList`
- **Where:** `ShiftService.getShiftsByEmployee()`
- **Why:** Bidirectional traversal of shifts (forward = chronological, reverse = most recent first)
- Also used for shift conflict detection (< 8hr gap between consecutive shifts)

### 3. Singly Linked List — `LeaveRequestQueue`
- **Where:** `LeaveRequestService`
- **Why:** FIFO queue for processing pending leave requests in order of submission
- Managers can process next-in-queue or approve/reject by ID

### 4. Circular Linked List — `ShiftRotationList`
- **Where:** `ShiftService.generateWeeklyShifts()`
- **Why:** Models MORNING → AFTERNOON → NIGHT → MORNING rotation naturally without boundary checks
- Used to auto-generate weekly shift schedules

---

## 🚀 Setup & Run

### Prerequisites
- Java 17+
- MySQL 8+
- Maven 3.8+

### Steps

```bash
# 1. Clone the project
git clone https://github.com/yourusername/shiftsync-pro.git
cd shiftsync-pro

# 2. Create MySQL database
mysql -u root -p
CREATE DATABASE shiftsync_db;
exit;

# 3. Update credentials in application.properties
spring.datasource.username=root
spring.datasource.password=your_password

# 4. Build and run
mvn clean install
mvn spring-boot:run
```

### Access
- **Swagger UI:** http://localhost:8080/swagger-ui.html
- **Login:** POST http://localhost:8080/api/auth/login

---

## 📡 API Endpoints

### Authentication
```
POST   /api/auth/login          ← Login (form: username, password)
POST   /api/auth/logout         ← Logout
```

### Employees
```
POST   /api/employees           ← Create employee       [ADMIN]
GET    /api/employees           ← Get all employees     [ADMIN, MANAGER]
GET    /api/employees/{id}      ← Get employee by ID    [ALL]
PUT    /api/employees/{id}      ← Update employee       [ADMIN]
DELETE /api/employees/{id}      ← Delete employee       [ADMIN]
```

### Shifts
```
POST   /api/shifts                          ← Create shift             [ADMIN, MANAGER]
GET    /api/shifts/{id}                     ← Get shift by ID          [ALL]
GET    /api/shifts/employee/{employeeId}    ← Get employee shifts      [ALL]
GET    /api/shifts/date/{date}              ← Shifts on a date         [ADMIN, MANAGER]
GET    /api/shifts/range?from=&to=          ← Shifts in date range     [ADMIN, MANAGER]
POST   /api/shifts/generate-weekly          ← Auto-generate weekly     [ADMIN, MANAGER]
GET    /api/shifts/conflict-check/{empId}   ← Check shift conflict     [ADMIN, MANAGER]
PATCH  /api/shifts/{id}/status              ← Update shift status      [ADMIN, MANAGER]
DELETE /api/shifts/{id}                     ← Delete shift             [ADMIN, MANAGER]
```

### Leave Requests
```
POST   /api/leaves/apply                ← Apply for leave        [ALL]
GET    /api/leaves                      ← All leave requests      [ADMIN, MANAGER]
GET    /api/leaves/pending              ← Pending leaves          [ADMIN, MANAGER]
GET    /api/leaves/employee/{empId}     ← Employee's leaves       [ALL]
PUT    /api/leaves/{id}/decision        ← Approve/Reject          [ADMIN, MANAGER]
POST   /api/leaves/process-next         ← Process next in queue   [ADMIN, MANAGER]
GET    /api/leaves/queue-size           ← Pending queue size      [ADMIN, MANAGER]
```

### Attendance
```
POST   /api/attendance/checkin          ← Check in                [ALL]
POST   /api/attendance/checkout         ← Check out               [ALL]
GET    /api/attendance/employee/{id}    ← Employee attendance      [ALL]
GET    /api/attendance/range?from=&to=  ← Attendance in range      [ADMIN, MANAGER]
GET    /api/attendance/report/monthly   ← Monthly report           [ADMIN, MANAGER]
```

---

## 📊 Sample API Calls

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -d "username=admin@shiftsync.com&password=admin123" \
  -c cookies.txt
```

### Create Employee
```bash
curl -X POST http://localhost:8080/api/employees \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "name": "Alice Smith",
    "email": "alice@company.com",
    "password": "pass123",
    "phone": "9876543210",
    "department": "Engineering",
    "role": "EMPLOYEE"
  }'
```

### Generate Weekly Shifts
```bash
curl -X POST "http://localhost:8080/api/shifts/generate-weekly?employeeId=1&startDate=2025-06-16" \
  -b cookies.txt
```

### Monthly Attendance Report
```bash
curl "http://localhost:8080/api/attendance/report/monthly?employeeId=1&year=2025&month=6" \
  -b cookies.txt
```

---

## 📄 Resume Points

**ShiftSync Pro – Employee Shift Management System**
- Built a Spring Boot REST API with MySQL for managing employee shifts, leaves, and attendance reports with role-based access control (ADMIN/MANAGER/EMPLOYEE) using Spring Security session-based authentication.
- Implemented core scheduling logic using **Doubly Linked List** for bidirectional shift traversal, **Circular Linked List** for automatic shift rotation, **Singly Linked List** as a FIFO leave queue, and **HashMap** for O(1) employee lookup.

---

## 👨‍💻 Author
Built as a portfolio project to demonstrate Spring Boot REST API design with real-world Data Structure applications.
