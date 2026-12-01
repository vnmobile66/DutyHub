# Frontend integration

1. Copy `.env.example` to `.env`, set a 32+ character `JWT_SECRET`, and configure MongoDB.
2. Run `npm install`, `npm run build`, then `npm run dev`.
3. Login with `POST /api/auth/login`; retain `data.accessToken` and send it as a Bearer token.
4. Use `/docs` for the interactive OpenAPI shell and [API_CONTRACT.md](./API_CONTRACT.md) as the stable contract.

The backend does not expose public registration. Create the first HR with `npm run seed:hr` after setting the three `INITIAL_HR_*` variables.
