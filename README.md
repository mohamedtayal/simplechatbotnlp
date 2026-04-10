# Stress AI Chatbot

## Run locally

Double-click:

```bat
run_project.bat
```

Or run:

```bat
D:\jjj\frontend NLP project\run_project.bat
```

Frontend:

```text
http://127.0.0.1:5173
```

Backend:

```text
http://127.0.0.1:8000
```

## Project structure

- `CHAT BOT/`: React + Vite frontend
- `backend/`: FastAPI backend
- `data/data.json`: main chatbot dataset

## Important note

GitHub stores the code only. GitHub by itself does not run the FastAPI backend.

If you publish the project online:

- deploy the backend separately
- deploy the frontend separately
- set `VITE_API_BASE_URL` in the frontend to your backend URL

## Example environment files

- `backend/.env.example`
- `CHAT BOT/.env.example`

## Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```
