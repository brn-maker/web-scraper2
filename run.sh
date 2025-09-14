#!/bin/bash

echo "Starting Web Scraper & Analytics Dashboard..."
echo "---------------------------------------------"

# Start the backend scraper
echo "[1/2] Starting backend scraper..."
cd backend
source venv/bin/activate
python main.py

echo "Scraped data saved to: ../data/"

# Start the frontend dashboard
echo "[2/2] Starting frontend dashboard..."
cd ../dashboard
npm run dev

echo "Dashboard available at: http://localhost:3000"
echo "---------------------------------------------"