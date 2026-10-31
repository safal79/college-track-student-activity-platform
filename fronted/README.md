# 🎓 CollegeTrack

A full-stack web application for managing student activities, achievements, and certificates in higher education institutions.

CollegeTrack provides a centralized platform where students can record their extracurricular activities and achievements, while administrators can review submissions, approve activities, and verify certificates.

## ✨ Features

### Student
- Secure registration and login
- Student profile management
- Submit and manage activities
- Track activity approval status and points
- Upload and manage certificates
- View certificate verification status

### Administrator
- Admin dashboard with statistics
- View and manage student activities
- Approve or reject activity submissions
- Assign points to approved activities
- Review and verify student certificates
- View student records

## 🛠️ Tech Stack

### Frontend
- React
- Vite
- Tailwind CSS
- React Router
- Axios
- Recharts
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

## 📁 Project Structure

```text
college-track/
├── fronted/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── backend/
│   ├── src/
│   ├── package.json
│   └── package-lock.json
├── .gitignore
└── README.md