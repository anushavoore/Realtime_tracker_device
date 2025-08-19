# Real-Time Location Tracker (DRF + React)
## Backend (Django REST Framework)
```bash
cd backend
python -m venv .venv && source .venv/bin/activate  # or .venv\Scripts\activate on Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 
```
## Frontend (React + Leaflet)
```bash
cd ../frontend
npm install
npm run dev
```
The frontend polls `/api/locations/latest/` every 5s and renders markers.
