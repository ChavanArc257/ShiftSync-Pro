# 🕐 ShiftSync Pro — Full Stack Employee Shift Management System

A complete full-stack application built with **React.js + Tailwind CSS** (frontend) and **Spring Boot + MySQL** (backend).

---

## 📁 Project Structure

```
shiftsync-pro-fullstack/
├── frontend/          ← React.js + Tailwind CSS
├── backend/           ← Spring Boot + MySQL
├── docker-compose.yml ← Run everything with one command
└── README.md
```

---

## 🚀 Quick Start

### Option 1 — Docker (Recommended)
```bash
docker-compose up --build
```
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080
- Swagger UI: http://localhost:8080/swagger-ui.html

### Option 2 — Manual

**Backend:**
```bash
cd shiftsync-pro
# Update application.properties with your MySQL credentials
mvn spring-boot:run
```

**Frontend:**
```bash
cd shiftsync-frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

---

## 🔐 Default Login Credentials

| Role     | Email                      | Password    |
|----------|----------------------------|-------------|
| ADMIN    | admin@shiftsync.com        | admin123    |
| MANAGER  | manager@shiftsync.com      | manager123  |
| EMPLOYEE | emp@shiftsync.com          | emp123      |

---

## 🧩 Features

| Module         | Features |
|----------------|----------|
| **Auth**       | Session login, role-based redirect, logout |
| **Dashboard**  | Stats, bar chart (weekly shifts), pie chart (shift types) |
| **Employees**  | CRUD table, search, filter by role |
| **Shifts**     | Create/delete, weekly auto-generate, conflict check |
| **Leaves**     | Apply, approve/reject, FIFO queue, filter by status |
| **Attendance** | Check-in/out, date range filter, summary cards |
| **Reports**    | Monthly report, attendance %, breakdown chart |

---

## 🧠 Data Structures Used

| DSA | Class | Purpose |
|-----|-------|---------|
| HashMap | `EmployeeCache` | O(1) employee lookup |
| Doubly Linked List | `ShiftDoublyLinkedList` | Bidirectional shift traversal + conflict detection |
| Singly Linked List | `LeaveRequestQueue` | FIFO leave processing queue |
| Circular Linked List | `ShiftRotationList` | Auto shift rotation (MORNING→AFTERNOON→NIGHT) |

---

## 🛠 Tech Stack

**Frontend:** React 18, React Router v6, Tailwind CSS, Recharts, Axios

**Backend:** Java 17, Spring Boot 3.2, Spring Security, Spring Data JPA, MySQL

**DevOps:** Docker, Docker Compose, Nginx

---

## 📄 Resume Points

**ShiftSync Pro – Employee Shift Management System | Java, Spring Boot, React.js, MySQL**
- Built a full-stack Employee Shift Management system using Spring Boot REST API and React.js + Tailwind CSS frontend with role-based access control (ADMIN/MANAGER/EMPLOYEE) via Spring Security session authentication.
- Implemented core scheduling logic using Doubly Linked List for bidirectional shift traversal, Circular Linked List for auto shift rotation, Singly Linked List as a FIFO leave queue, and HashMap for O(1) employee lookup.
- Developed 7 frontend modules (Dashboard, Employees, Shifts, Leaves, Attendance, Reports) with live charts using Recharts, and containerized the full stack using Docker Compose.
