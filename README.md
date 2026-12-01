# DutyHub Backend

Node.js, Express, TypeScript, MongoDB/Mongoose and JWT backend for the DutyHub duty-roster system.

## Run

```bash
npm install
cp .env.example .env
npm run build
npm run dev
```

Set `MONGODB_URI` and a 32+ character `JWT_SECRET`. To create the first HR, set `INITIAL_HR_EMAIL`, `INITIAL_HR_PASSWORD`, and `INITIAL_HR_EMPLOYEE_CODE`, then run `npm run seed:hr`.

API reference: `docs/API_CONTRACT.md`; interactive endpoint: `http://localhost:5000/docs` by default.
