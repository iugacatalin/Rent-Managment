#!/bin/bash

# Kill ports 8000 and 5173 to ensure clean start
lsof -ti:8000 | xargs kill -9 2>/dev/null
lsof -ti:5173 | xargs kill -9 2>/dev/null

echo "Starting Backend..."
cd backend
python3 manage.py migrate
python3 manage.py runserver &

echo "Starting Frontend..."
cd ../frontend
npm run dev
