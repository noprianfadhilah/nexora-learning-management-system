
<div align="left">

# ✦ N E X O R A

### PHYSICS LEARNING MANAGEMENT SYSTEM

**An Interactive Digital Learning Platform for High School Physics**

A modern Physics Learning Management System designed to create a more interactive, accessible, and engaging physics learning experience through digital technology.


</div>

---

## 📖 ABOUT NEXORA

**NEXORA (Physics Learning Management System)** is a web-based educational platform developed to support the teaching and learning process of high school physics.

NEXORA focuses on **Dynamic Electricity (Listrik Dinamis)** and integrates learning materials, digital assessments, interactive simulations, learning progress monitoring, discussion spaces, and AI-powered feedback into one integrated learning environment.

The platform provides two main workspaces:

- **Teacher Workspace:** An environment for teachers to manage learning materials, assessments, students, and learning activities.
- **Student Workspace:** An interactive learning environment where students can access materials, complete assessments, explore simulations, and monitor their learning progress.

NEXORA combines educational principles with modern web technologies to create a more structured, interactive, and student-centered learning experience.

## 🌱 BACKGROUND

Physics is often considered a challenging subject because students are required to understand abstract concepts, mathematical relationships, and physical phenomena.

Traditional learning approaches may not always provide sufficient opportunities for students to explore concepts independently, visualize physical processes, and receive immediate feedback.

The development of NEXORA is motivated by the need for an integrated digital learning environment that connects learning resources, assessments, simulations, and feedback within a single platform.

Through NEXORA, students are encouraged to become more active in exploring physics concepts, while teachers are provided with digital tools to organize and monitor the learning process.

## 🎯 VISION AND MISSION

### Vision

To become an interactive and innovative digital learning platform that supports meaningful physics education through the integration of educational technology.

### Mission

1. Provide accessible and structured digital physics learning materials.
2. Support interactive learning through digital simulations and learning activities.
3. Facilitate effective assessment and evaluation of student understanding.
4. Integrate AI-powered feedback to support personalized learning.
5. Help teachers manage learning activities through an integrated digital platform.
6. Encourage independent learning, critical thinking, and scientific exploration.

## 🚀 PROJECT OBJECTIVES

NEXORA is designed to:

- Improve accessibility to physics learning resources.
- Facilitate interactive and technology-supported learning.
- Provide structured digital assessments.
- Support students in understanding Dynamic Electricity concepts.
- Assist teachers in managing learning activities.
- Provide feedback and learning progress information.
- Create a more engaging and student-centered learning experience.

---

## ✨ KEY FEATURES

### 1. Learning Management

- Digital learning material management.
- Structured chapters and subchapters.
- Learning resources including documents, images, videos, and external links.
- Student learning progress tracking.
- Assignment management.

### 2. Digital Assessment

- Interactive online quizzes.
- Multiple-choice and essay assessments.
- Automatic assessment timer.
- Automatic answer saving.
- Student assessment results.
- Remedial assessment opportunities.

### 3. AI-Powered Feedback

- AI-assisted learning feedback.
- Support for understanding student assessment results.
- Personalized learning recommendations.
- Assistance in identifying areas that require further improvement.

### 4. Interactive Learning

- Physics learning simulations.
- Electrical circuit exploration.
- Physics calculator.
- Learning discussion space.
- Live learning sessions.

### 5. Student Development

- Student reflection activities.
- Learning progress monitoring.
- Personal learning profile.
- Assessment history.
- Assignment activities.

### 6. Teacher Management

- Learning material management.
- Quiz and assessment management.
- Student data management.
- Learning analytics.
- Discussion management.
- Live learning management.
- Application settings.

---

## 👥 USER WORKSPACES

NEXORA provides two different interfaces based on user roles.

### 🧑‍🏫 Teacher Workspace

Designed to help teachers organize, manage, and evaluate learning activities.

Main features:

- Teacher Dashboard
- Manage Learning Materials
- Manage Quizzes
- Student Data
- Learning Analytics
- AI Feedback
- Discussion Room
- Live Learning
- Physics Simulation
- Physics Calculator
- Assignments
- Feedback Management
- Application Settings

### 🎓 Student Workspace

Designed to provide students with an interactive and organized learning environment.

Main features:

- Student Dashboard
- Learning Courses
- Learning Materials
- Online Quizzes
- Learning Results
- AI Feedback
- Discussion Room
- Live Learning
- Physics Simulation
- Physics Calculator
- Student Reflection
- Assignments
- Personal Profile
- Learning Guide

---

## 🛠 TECHNOLOGY STACK

NEXORA is developed using modern web development technologies.

| Technology | Purpose |
|---|---|
| Next.js 16 | Full-stack React framework |
| React | User interface development |
| TypeScript | Type-safe development |
| Tailwind CSS | Responsive interface styling |
| Supabase | Backend services and database |
| PostgreSQL | Relational database |
| Supabase Auth | Authentication and user management |
| Supabase Storage | File and image storage |
| OpenAI API | AI-powered feedback |
| Jitsi | Live learning integration |
| Vercel | Application deployment |
| Git & GitHub | Version control and project repository |

---

## 🏗 SYSTEM ARCHITECTURE

NEXORA uses a modern web application architecture.

**Frontend Layer**
- Next.js App Router
- React Components
- TypeScript
- Tailwind CSS

**Backend Layer**
- Next.js API Routes
- Supabase Authentication
- Supabase Database
- Supabase Storage

**AI Integration**
- OpenAI API
- AI Feedback Processing

**External Integration**
- Jitsi Live Learning
- Vercel Deployment

### Application Workflow

1. Users access the NEXORA web application.
2. Users authenticate through Supabase Authentication.
3. The application identifies the user's role.
4. Users are redirected to their respective workspaces.
5. Learning activities and data are processed through the application backend.
6. Supabase stores and manages application data.
7. AI integration provides additional learning feedback when requested.

---

## 🗄 DATABASE AND STORAGE

NEXORA uses Supabase as its backend infrastructure.

### Main Database Components

| Table | Description |
|---|---|
| profiles | User profiles and role information |
| materials | Learning material data |
| lesson_progress | Student learning progress |
| quizzes | Quiz and assessment information |
| quiz_attempts | Student assessment attempts |
| student_ai_feedback | AI-generated learning feedback |
| live_sessions | Live learning session information |
| developer_profile | Developer profile information |

### Storage Buckets

- `materials-files` – Learning resources and documents.
- `quiz-images` – Images used in assessments.
- `profile-photos` – User profile photographs.

---

## 🖥 APPLICATION PREVIEW

<div align="center">

### NEXORA – Digital Physics Learning Environment

<!-- Replace these placeholders with actual application screenshots -->

| Teacher Workspace | Student Workspace |
|---|---|
| Add Teacher Dashboard Screenshot | Add Student Dashboard Screenshot |

| Learning Materials | Interactive Simulation |
|---|---|
| Add Materials Screenshot | Add Simulation Screenshot |

| Digital Assessment | AI Feedback |
|---|---|
| Add Quiz Screenshot | Add AI Feedback Screenshot |

</div>

---

## 💻 GETTING STARTED

Follow these steps to run NEXORA locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- A Supabase account
- An OpenAI API key (for AI-powered features)

### 1. Clone the Repository

```bash
git clone https://github.com/rianfadhilah255-beep/nexora-learning-management-system.git
```

### 2. Navigate to the Project Directory

```bash
cd nexora-learning-management-system
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root directory.

Add the required environment variables.

### 5. Run the Development Server

```bash
npm run dev
```

### 6. Open the Application

Visit:

```text
http://localhost:3000
```

---

## 🔐 ENVIRONMENT VARIABLES

The application requires the following environment variables.

| Variable | Description |
|---|---|
| NEXT_PUBLIC_SUPABASE_URL | Supabase project URL |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Supabase publishable key |
| OPENAI_API_KEY | OpenAI API key for AI features |

Example configuration:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url

NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key

OPENAI_API_KEY=your_openai_api_key
```

**Important:** Never upload your actual API keys, database credentials, or `.env.local` file to a public repository.

---

## 📂 PROJECT STRUCTURE

The project uses the Next.js App Router architecture.

```text
nexora/
│
├── public/
│   └── assets/
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── ai-feedback/
│   │   │
│   │   ├── teacher/
│   │   │
│   │   ├── student/
│   │   │
│   │   ├── courses/
│   │   │
│   │   ├── discussion/
│   │   │
│   │   ├── live/
│   │   │
│   │   ├── simulation/
│   │   │
│   │   ├── calculator/
│   │   │
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │
│   └── lib/
│
├── .env.local
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
├── next.config.ts
└── README.md
```

*Note: This is a simplified representation of the application structure.*

---

## 🌐 DEPLOYMENT

NEXORA is deployed using Vercel.

**Live Application:**

https://nexora-lms-two.vercel.app

### Deployment Platform

- Hosting: Vercel
- Repository: GitHub
- Backend: Supabase

### Deployment Steps

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure the required environment variables.
4. Connect the Supabase project.
5. Deploy the application.
6. Access the application through the deployment URL.

---

## 👨‍💻 DEVELOPER IDENTITY

<div align="center">

<img src="https://github.com/noprianfadhilah.png" 
     width="160" 
     height="160" 
     style="border-radius: 50%;" 
     alt="Noprian Profile Picture" />

### NOPRIAN FADHILAH

**Founder & Developer of NEXORA**

Physics Education Student  
Universitas Sriwijaya

[GitHub](https://github.com/noprianfadhilah)

</div>

### About the Developer

Noprian is a Physics Education student at Universitas Sriwijaya with an interest in educational technology, digital product development, user interface design, and innovative approaches to physics learning.

NEXORA was developed as an initiative to integrate physics education with digital technology, creating a learning environment that is more interactive, accessible, and meaningful for both teachers and students.

### Developer's Role

- Project conceptualization and planning.
- Learning platform design and development.
- User interface and user experience implementation.
- Frontend and backend development.
- Database integration and management.
- Educational feature development.
- AI integration.
- Application testing and deployment.

### Developer Information

| Information | Details |
|---|---|
| Name | Noprian Fadhilah |
| Position | Founder & Developer |
| Institution | Universitas Sriwijaya |
| Field of Study | Physics Education |
| Project | NEXORA |
| Domain | Educational Technology |

---

## 📋 PROJECT INFORMATION

| Category | Details |
|---|---|
| Project Name | NEXORA |
| Full Name | Physics Learning Management System |
| Project Type | Web-Based Educational Platform |
| Educational Level | Senior High School |
| Main Subject | Physics |
| Main Topic | Dynamic Electricity |
| Target Users | Teachers and Students |
| Development Framework | Next.js |
| Backend Infrastructure | Supabase |
| Deployment Platform | Vercel |
| Repository | GitHub |
| Developer | Noprian Fadhilah |
| Institution | Universitas Sriwijaya |

---

<div align="left">

## ✦ N E X O R A

**Empowering Physics Education Through Technology.**

*Making Physics Learning More Interactive, Accessible, and Meaningful.*

© 2026 NEXORA — Physics Learning Management System

**Designed & Developed by Noprian Fadhilah**  
Universitas Sriwijaya

</div>

