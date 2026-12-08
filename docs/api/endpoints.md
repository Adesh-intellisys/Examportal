# API endpoints

The API currently exposes a health endpoint:

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Confirms that the API process is running. |

Example response:

```json
{
  "status": "ok",
  "service": "examportal-api"
}
```

Set `HOST` and `PORT` in `apps/api/.env` to configure the listener. Copy
`apps/api/.env.example` as a starting point. The current API is a startup and
health-check scaffold; exam, authentication, and database endpoints are not
implemented yet.