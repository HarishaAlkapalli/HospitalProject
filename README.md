# KavithaH Hospitals - Multispecialty Healthcare & Hospital Management Platform
📍 **Location:** Karimnagar, Telangana, India  
💻 **Tech Stack:** MongoDB Atlas + Express.js + React.js + Node.js (MERN) + TailwindCSS + Razorpay

---

## 🏗️ Project Architecture & Overview

### 10 Core Modules
1. **Home:** Hospital information, medical services, doctor directory, emergency contacts.
2. **Authentication:** Registration, login, JWT authorization, bcrypt password hashing, role-based access.
3. **Patient Management:** Patient profiles, medical history, allergies, emergency contacts.
4. **Doctor Management:** Doctor profiles, departments, fees, schedules & slot availability.
5. **Appointment Management:** Real-time booking, rescheduling, cancellations, status tracking.
6. **OPD Management:** Outpatient visits, vitals signs, doctor notes, digital prescriptions.
7. **IPD Management:** Inpatient admissions, room/bed assignments, nursing logs, discharges.
8. **Billing & Payments:** Automated invoices, Razorpay Indian payment gateway, receipts, refunds.
9. **Pharmacy & Laboratory:** Medicine inventory, stock alerts, test bookings, diagnostic reports.
10. **Admin & Reports:** Staff directory, department management, financial & clinical analytics.

---

## 👥 Supported Roles
- **Admin**: Full system access, staff, departments, hospital-wide analytics.
- **Doctor**: Patient consultations, digital prescriptions, lab orders, appointment schedule.
- **Receptionist**: Patient check-in/registration, appointment bookings, bed assignments, counter billing.
- **Nurse**: Inpatient care, vitals monitoring, daily nursing notes.
- **Patient**: Personal appointments, prescriptions, invoices, online fee payments.
- **Pharmacist**: Medicine stock management, dispensing, prescription fulfillment.
- **Lab Technician**: Diagnostic test processing, results entry, PDF report generation.

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- MongoDB (Atlas cluster or local MongoDB instance)

### 2. Installation
Install root tooling plus server/client dependencies:
```bash
# Run once from the project root:
npm run setup
```
Or install individually:
```bash
# Server dependencies
cd server
npm install

# Client dependencies
cd ../client
npm install
```

### 3. Configuration
Copy `server/.env.example` to `server/.env`, then edit the new file with your own credentials. Do not upload or commit `.env` files. Never use real patient information while developing.

Review and customize configuration in `server/.env`:
- `MONGO_URI`: Your MongoDB Atlas connection string.
- `JWT_SECRET`: Secure secret string for token signing.
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`: Razorpay test/production credentials.

### 4. Running Development Servers
```bash
# Start backend API (Port 5000)
cd server
npm run dev

# Start frontend (Port 5173)
cd client
npm run dev
```
Both can also be launched together from the root using:
```bash
npm run dev
```

---

## Important implementation status

This repository is a starter scaffold, not yet a complete hospital management application. The current authentication endpoints are implemented, but most hospital module routes return placeholder messages. Appointment workflows, patient/doctor CRUD, OPD/IPD operations, pharmacy/lab workflows, admin reporting, and Razorpay order creation/payment verification still need implementation and testing. Do not use it for real patient care or real payments until those workflows, access controls, audit logs, backups, and security have been reviewed.

Public self-registration is restricted to the `patient` role. Create staff/admin accounts only through a protected administrator setup process.

## 🗺️ Roadmap Progress
- [x] **Phase 1: Project Setup** (Complete MERN folder structure, Express server, MongoDB models, React+Vite, TailwindCSS, routing, AuthContext)
- [ ] **Phase 2: UI Development** (Home page, navigation, responsive design, role dashboards)
- [ ] **Phase 3: Authentication & Authorization** (Full JWT login, registration, password management, RBAC)
- [ ] **Phase 4: Hospital Modules** (Patients, Doctors, Appointments, OPD, IPD)
- [ ] **Phase 5: Billing & Payments** (Invoicing, Razorpay integration, receipt downloads)
- [ ] **Phase 6: Pharmacy & Laboratory** (Medicine inventory, lab test workflow)
- [ ] **Phase 7: Admin Dashboard & Analytics** (Reports, staff management, KPIs)
- [ ] **Phase 8: Testing, Security & Deployment**


## Doctor profiles and appointment booking update

This update adds nine fictional demonstration doctor profiles and a patient appointment workflow.

### Start the project

1. Configure `server/.env` with your MongoDB connection and JWT secret (do not share secrets).
2. In a terminal, run `npm install` in `server` and `client` if dependencies are not installed.
3. From the `server` folder, run `npm run seed:doctors` once to create/update the demo doctors and their Monday-Saturday, 09:00-17:00 schedule.
4. Start the backend with `npm run dev` in `server`.
5. Start the frontend with `npm run dev` in `client`.

Demo doctor accounts are seeded for profile display only. Their password is `DemoDoctor@123`; change or remove these demo credentials before any shared or production deployment. The demo doctors and availability are fictional and must not be used for real patient care.

### Appointment behavior

- Patients must register and sign in before confirming a booking.
- Appointment slots are 30 minutes.
- A database unique slot key prevents two active appointments for the same doctor/date/time.
- Cancelling an appointment releases its slot.
- Public doctor pages show whether a time slot is booked, but never expose another patient's identity or personal information.
- The patient dashboard displays appointment history and any medical-history entries stored on that patient's record.

This is a development/demo workflow, not a production-ready clinical system. Add staff authorization, audit logging, privacy/security review, backups, and real operational scheduling rules before real patient use.


## Fix for "No slots for this date" and Login to Book button

After extracting the project, open a terminal in `Hospital_Project/server` and run:

```bash
npm install
npm run seed:doctors
npm run dev
```

The demo seed configures all seven days (Monday through Sunday), 9:00 AM to 5:00 PM, in 30-minute slots. Re-run the seed whenever the demo doctors' weekly schedules need to be refreshed.

In a second terminal, open `Hospital_Project/client` and run:

```bash
npm install
npm run dev
```

The unauthenticated "Login to Book Appointment" button is clickable even before a time is selected. After login or registration, return to the doctor's page, select a green slot, and confirm the appointment. A patient account must be used to book.

If the API says a doctor's schedule is missing, verify that `npm run seed:doctors` completed successfully and that the server and seed command use the same `server/.env` MongoDB database.
