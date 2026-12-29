# 🏥 Hospital AI Platform

> A role-based hospital management system with a companion service that turns consultation audio into structured clinical documents.

![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white) ![Django](https://img.shields.io/badge/Django_REST-092E20?logo=django) ![React](https://img.shields.io/badge/React_18-20232A?logo=react) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)

## ✨ What it does
- **Care workflows:** departments, doctors, patients and appointments
- **Pharmacy:** prescriptions, dispensing and low-stock tracking
- **Laboratory:** lab workflows for technicians
- **Access control:** JWT login with roles for Admin, Doctor, Patient, Receptionist, Pharmacist and Lab staff
- **DocAI:** audio transcription, structured medical notes and PDF export

## 🧭 Architecture
```mermaid
flowchart LR
    UI[React + Vite] -->|REST / JWT| API[Django REST API]
    API --> DB[(PostgreSQL)]
    DOC[DocAI service] --> AI[Groq: Whisper + Llama]
```

## 🗂️ Structure
```
services/
├── hospital/   # Django API and React frontend
└── docai/      # Medical transcription service
```

## 🚀 Quick start

**Backend**
```bash
cd services/hospital
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

`services/hospital/.env`
```env
SECRET_KEY=change-me
DEBUG=True
ALLOWED_HOSTS=127.0.0.1
DB_NAME=hospital
DB_USER=postgres
DB_PASSWORD=change-me
DB_HOST=localhost
DB_PORT=5432
```

**Frontend** (http://localhost:3000)
```bash
cd services/hospital/frontend
npm install && npm run dev
```

**DocAI**
```bash
cd services/docai
pip install -r requirements.txt      # use a separate virtual environment
python manage.py migrate
python manage.py runserver 8001
```
DocAI needs `GROQ_API_KEY`, plus `HOSPITAL_API_KEY` for its integration endpoints.

## ⚠️ Note
A learning project. It is not certified for real patient data or clinical use.
