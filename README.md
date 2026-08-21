# StudentConnect

StudentConnect helps students discover collaborators, create projects, and join teams.

## Run locally

```bash
npm install
copy .env.example .env
npm run seed
npm run server
```

In a second terminal:

```bash
npm run dev
```

MongoDB must be running before `npm run seed`. Use MongoDB locally with the default URI in `.env.example`, or replace `MONGODB_URI` with a MongoDB Atlas connection string.

Useful checks:

```bash
npm run lint
npm run build
```

See [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md) for the data model, API routes, and current MVP boundaries.

