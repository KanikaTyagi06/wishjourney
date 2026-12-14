# Deploying WishJourney

Frontend on Vercel, backend on Render, PostgreSQL on Neon or Render.

## 0. Push to GitHub
Copy these files over your repo, run the app locally, then commit and push.

## 1. Database
Create a PostgreSQL database. Note host, port, name, user and password.

## 2. Image storage
Render's disk is wiped on each deploy, so create an S3-compatible bucket
(Cloudflare R2 works) with public read access and an access key.

## 3. Backend (Render, "Web Service")
- Root directory: `backend`
- Build: `pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate`
- Start: `gunicorn config.wsgi`
- Environment:
  - `PYTHON_VERSION=3.12.3`
  - `SECRET_KEY` (long random string), `DEBUG=False`
  - `ALLOWED_HOSTS=your-api.onrender.com`
  - `CSRF_TRUSTED_ORIGINS=https://your-api.onrender.com`
  - `DB_NAME DB_USER DB_PASSWORD DB_HOST DB_PORT`, `DB_SSLMODE=require`
  - `FRONTEND_URL` and `CORS_ALLOWED_ORIGINS`: `https://your-app.vercel.app`
  - `GOOGLE_CLIENT_ID`
  - `EMAIL_HOST EMAIL_PORT EMAIL_HOST_USER EMAIL_HOST_PASSWORD DEFAULT_FROM_EMAIL`
  - `AWS_STORAGE_BUCKET_NAME AWS_S3_ENDPOINT_URL AWS_S3_CUSTOM_DOMAIN AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY`

Email must be set up, or new users never get their verification link.
Render's free plan blocks the usual SMTP ports; use port 2525 if your email
provider offers it (Brevo does), or a paid instance.

## 4. Frontend (Vercel)
- Root directory: `frontend`
- `NEXT_PUBLIC_API_URL=https://your-api.onrender.com/api/v1`
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (same value as the backend)

## 5. After the first deploy
- Put the real Vercel URL into `FRONTEND_URL` and `CORS_ALLOWED_ORIGINS`.
- In Google Cloud Console, add that URL to "Authorized JavaScript origins".
- From your computer, with `backend/.env` pointing at the production database,
  run `python manage.py createsuperuser`.
- Sign in at `/admin/` and add categories (the database starts empty).
- Test: register, verify email, log in, add a wish, upload a memory photo.
