# Nandhi Inn Lodge - Booking & Management System

A full-stack web application designed for Nandhi Inn Lodge, offering a seamless room booking experience, an admin management dashboard, Razorpay payment integration, and an AI-powered concierge chatbot using Google's Gemini.

## 🚀 Tech Stack
- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Python, FastAPI, SQLAlchemy
- **Database:** MySQL
- **AI Integration:** Google Gemini API (gemini-2.5-flash)
- **Payments:** Razorpay Integration

## 📂 Project Structure
- `/frontend`: Contains the React user interface and admin dashboards.
- `/backend`: Contains the FastAPI server, database models, endpoints, and the AI agent logic.

## ⚙️ Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher)
- [Python](https://www.python.org/) (3.9 or higher)
- MySQL Server

## 🛠️ Setup Instructions

### 1. Backend Setup
Navigate to the backend directory:
```bash
cd backend
```

Create a virtual environment and install dependencies:
```bash
python -m venv venv
venv\Scripts\activate   # On Windows
pip install -r requirements.txt
```

Create a `.env` file inside the `backend/` folder and configure your credentials:
```env
DATABASE_URL="mysql+pymysql://<user>:<password>@localhost:3306/nandhi_inn_db"
RAZORPAY_KEY_ID="your_razorpay_key_id"
RAZORPAY_KEY_SECRET="your_razorpay_secret"
GEMINI_API_KEY="your_gemini_api_key"
```

Start the FastAPI server:
```bash
uvicorn main:app --reload
```
*The backend API will run on http://localhost:8000*

### 2. Frontend Setup
Open a new terminal and navigate to the frontend directory:
```bash
cd frontend
```

Install the NPM dependencies and start the Vite development server:
```bash
npm install
npm run dev
```
*The frontend application will be available at http://localhost:5173*

## 🔒 Security Best Practices
- **Do NOT** commit your `backend/.env` file to GitHub.
- **Do NOT** hardcode API keys (like Gemini or Razorpay) directly into the Python or JavaScript files.
- The repository is configured with a `.gitignore` to prevent sensitive files from being pushed.
