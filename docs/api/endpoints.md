# Student accounts and exam activity

The web app uses these API routes:

| Method | Route | Authentication | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Create a student account and return a 7-day bearer token |
| `POST` | `/api/auth/login` | Public | Verify credentials and return a bearer token |
| `GET` | `/api/auth/me` | Student | Return the signed-in student profile |
| `POST` | `/api/activity/views` | Student | Record that the signed-in student opened a resource for an exam |
| `GET` | `/api/activity/exam-view-counts` | Student | Return distinct student counts for NEET, JEE, CET, and FMGE over the previous 7 days |

The exam counts are based on unique student accounts per exam, not resource opens or browser IDs. A student who opens several resources for the same exam is counted once in that exam's 7-day total.

## Local setup

1. Create a PostgreSQL database named `examportal`.
2. Copy `apps/api/.env.example` to `apps/api/.env` and set a private, random `JWT_SECRET` of at least 32 characters. Keep this secret out of source control.
3. Generate the Prisma client and apply migrations:

   ```powershell
   npm.cmd --workspace apps/api run db:generate
   npm.cmd --workspace apps/api run db:migrate
   ```

4. Start the API and web app in separate terminals with `npm.cmd run dev:api` and `npm.cmd run dev:web`.
5. Create or sign into a student account at `/signup` or `/login`. Exam views are recorded only for signed-in students.

Set `VITE_API_URL` if the API is hosted somewhere other than `http://localhost:4000/api`.