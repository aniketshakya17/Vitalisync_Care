# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/bf3ce22a-ec9a-4e1f-b353-f1cc5f5ee9fe

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/bf3ce22a-ec9a-4e1f-b353-f1cc5f5ee9fe) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/bf3ce22a-ec9a-4e1f-b353-f1cc5f5ee9fe) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)

## Vitalisync Care MERN overview

Backend (Node.js, Express, MongoDB via Mongoose)
- Auth: JWT access/refresh, RBAC (doctor/patient/admin)
- Models: User, DoctorProfile, PatientProfile, Slot, Appointment, Prescription, Report, Conversation, Message
- Features:
  - Doctors: profile, slots CRUD (overlap prevention)
  - Patients: profile
  - Appointments: list by user, book, doctor status update
  - Prescriptions: upsert/delete/by-appointment, PDF stub
  - Reports: upload via Multer, list/delete/view by doctor
  - Chat: Socket.io server, conversations, messages, presence

Frontend (React + Vite + Tailwind + shadcn)
- Auth: Axios client with refresh; JwtAuthContext; ProtectedRoute
- Pages:
  - Patient: dashboard, search doctors, view slots, booking, prescriptions
  - Doctor: dashboard, slot management, prescriptions
  - Admin: dashboard to approve doctors, list patients, delete users

## Run locally

Backend
```bash
cd server
npm i
cp .env.example .env   # set MONGO_URI, JWT secrets, CLIENT_ORIGIN
npm run dev
```

Frontend
```bash
cd vitalisync-care-main
npm i
echo VITE_API_URL=http://localhost:5000/api > .env
npm run dev
```

## API overview (selected)

Auth
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/refresh

Users/Admin
- GET /api/users/me
- GET /api/users/doctors?q=&specialization=
- GET /api/users/patients
- POST /api/users/doctors/:userId/approve (admin)
- DELETE /api/users/:userId (admin)

Doctors
- POST /api/doctors/profile
- GET /api/doctors/slots
- POST /api/doctors/slots
- PUT /api/doctors/slots/:slotId
- DELETE /api/doctors/slots/:slotId

Patients
- POST /api/patients/profile

Appointments
- GET /api/appointments
- GET /api/appointments/doctor/:doctorId/slots
- POST /api/appointments
- PATCH /api/appointments/:appointmentId/status

Prescriptions
- GET /api/prescriptions/appointment/:appointmentId
- POST /api/prescriptions
- DELETE /api/prescriptions/:prescriptionId
- GET /api/prescriptions/:prescriptionId/pdf

Reports
- GET /api/reports
- POST /api/reports (multipart/form-data: file, title)
- DELETE /api/reports/:reportId
- GET /api/reports/patient/:patientId

Chat
- GET /api/chat/conversations
- POST /api/chat/conversations
- GET /api/chat/conversations/:conversationId/messages

## Roadmap
- Implement real PDF generation (pdfkit) and styling
- Add validations (Joi) and rate limiting
- Build chat UI with online status and read receipts
- Search doctors with pagination and filters
- Appointments: patient cancellation flow and notifications
- Analytics endpoints for admin (system and revenue)
