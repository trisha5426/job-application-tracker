# Job Application Tracker (MERN)

A small full-stack app for tracking job applications: what you applied to, where each one stands, and what you owe it next. Built with MongoDB, Express, React and Node.

Everything in the demo data is fictional.

## Features

- Add, edit and delete applications (company, role, status, work mode, source, location, salary, applied date, job link, contact, next step, notes).
- Filter by status and search across company, role, location and notes.
- Sort by newest, oldest, company name or last updated.
- Live counters: total, still active, interviews, offers, response rate, and the next steps due within a week.
- Server-side validation with readable error messages, plus a central error handler so the API always answers in JSON.
- Twelve seeded demo applications so the UI is not empty on first run.

## Tech

| Layer | Choice |
| --- | --- |
| Database | MongoDB with Mongoose |
| API | Node.js, Express 5 |
| Frontend | React 19 with Vite |
| HTTP client | axios |
| Tests | node:test, supertest, mongodb-memory-server |
| Lint | oxlint |

## Architecture

```
job-tracker/
  server/
    src/
      server.js                   starts the HTTP server after connecting to MongoDB
      app.js                      builds the Express app (routes, static files, error handling)
      config/db.js                the Mongoose connection
      models/Application.js       the schema: fields, enums, validators, indexes
      controllers/                query logic for list, create, update, delete, stats
      routes/                     maps URLs to controller functions
      middleware/errorHandler.js  turns every error into JSON
      seed/seed.js                loads the fictional demo data
    tests/applications.test.js    the API tests
  client/
    src/
      api.js                      every network call, in one file
      constants.js                status labels, formatters, date helpers
      App.jsx                     page state: filters, list, stats, modal
      components/                 StatsBar, Toolbar, ApplicationList, ApplicationCard, ApplicationForm
```

The request path is the same for every endpoint:

```
React component -> api.js -> Express route -> controller -> Mongoose model -> MongoDB
                                    \-> error handler -> JSON error -> form banner
```

`server/src/app.js` exports `buildApp()` instead of starting a server itself. That one decision is why the tests can mount the same app with supertest, and why the real server and the tests cannot drift apart.

## API

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/health` | Liveness check |
| GET | `/api/applications` | List, with `?status=`, `?q=`, `?sort=` |
| GET | `/api/applications/stats` | Counters and next steps due in 7 days |
| GET | `/api/applications/:id` | One application |
| POST | `/api/applications` | Create (201) |
| PATCH | `/api/applications/:id` | Update the fields you send |
| DELETE | `/api/applications/:id` | Delete (204) |

Errors come back as `{ "error": "...", "errors": { "field": "message" } }`: 400 for bad input, 404 for a missing record.

## Setup on Windows

1. Install Node.js 22 LTS or newer from nodejs.org, then check it in PowerShell:
   ```powershell
   node -v
   npm -v
   ```
2. Create a free MongoDB Atlas cluster, add a database user, allow your IP address, and copy the connection string.
3. In the `server` folder, create `.env` from `.env.example` and paste your string:
   ```
   MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/job-tracker
   PORT=5000
   ```
   `.env` is git-ignored. Never commit it, never paste it into an AI chat.
4. Install dependencies in both folders:
   ```powershell
   cd server
   npm install
   cd ..\client
   npm install
   ```

## Run

Development, in two terminals:

```powershell
# terminal 1
cd server
npm run dev

# terminal 2
cd client
npm run dev
```

Open http://localhost:5173. Vite forwards `/api` to port 5000, so the browser never needs a full URL.

Single command, production build served by Express:

```powershell
cd client
npm run build
cd ..\server
npm start
```

Open http://localhost:5000.

Load the demo data. It refuses to overwrite real records unless you pass `--force`:

```powershell
cd server
npm run seed
```

## Tests

```powershell
cd server
npm test
```

The suite runs against an in-memory MongoDB, so it never touches your Atlas data. It covers:

- health check
- create, defaults, trimming
- validation failures: missing company, unknown status, bad job link, bad email, over-long field
- list, filter by status, search, unknown status filter
- read one, missing id (404), malformed id (400)
- stats counters and response rate
- update one field, rejected update, delete, delete missing
- unknown API route

## Screenshots

![Job Application Tracker](docs/app.png)

## Known limitations

- No authentication. It is a single-user tool; anyone who can reach the server can read and change the data.
- No pagination in the UI. The API caps a list response at 200 records.
- No file upload for resumes or cover letters.
- Status changes are not kept as a history, only the current status.
- Dates are stored in UTC and shown in the browser's local time.

## AI development log

Four real uses of the Code0 extension in VS Code. For each one, what I asked, what came back, and what I checked myself.

| What I asked Code0 | What it did | Did I accept it? | What I verified myself |
| --- | --- | --- | --- |
| Why does the Wishlist card show an applied date? | Flagged that the card rendered the date on every card, but its suggested field names did not exist in my working tree, because it had read a different copy of the repo. | Partly. I took the idea, not the code. | Opened `client/src/components/ApplicationCard.jsx`, found the real fields (`status`, `appliedOn`), wrote the condition myself, rebuilt the client, and confirmed Wishlist hides the date while applied still shows it. |
| What should I test for the required fields? | Suggested testing empty and whitespace-only values for Company and Role. | Yes. | Ran both in the browser: a blank Company was blocked with "Company is required", and a Role of only spaces was blocked with "Role is required". |
| Review the server validation and error handling. | Reviewed `models/Application.js`, `routes/applications.js` and `middleware/errorHandler.js`: company and role trimmed and required, updates run validators, every error path returns a status (400 validation and cast, 400 bad id, 404 no match). It was wrong twice: it said `status` defaults to Wishlist (my schema defaults to `applied`) and that `link` has no constraint (mine has a `httpUrl` validator). | Yes for what I confirmed, no for the two wrong claims. | Read the model myself and checked each claim against the source. Its review was based on the committed GitHub copy, not my local uncommitted files. |
| What should I do about whitespace-only `location` and `notes`? | Suggested a setter that turns a whitespace-only string into `undefined`. | No, I reverted it. | Saved an application with a Location of only spaces and read `/api/applications` directly instead of trusting the screen. The record still came back as `"location": ""`, so the setter changed nothing that gets stored. The real fix would be dropping the empty-string default on those fields, which I did not do because it changes how existing records read. |

What I would do differently: give Code0 the exact file paths and confirm it is reading my working tree. Twice it read a copy and its field names did not match my code.