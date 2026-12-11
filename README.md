# SkillSwap

SkillSwap connects people who want to learn a skill with people who can teach it. The app has a React frontend, an Express API, MongoDB storage, and Socket.IO chat. Google OAuth and Calendar support sign-in and meeting scheduling.

## Project structure

```text
SkillSwap/
├── Frontend/
│   ├── src/main.jsx              # Routes, auth initialization, socket connection
│   ├── src/pages/                # Login, home, skills, profile, chat, history
│   ├── src/components/           # Forms, cards, booking, requests, reviews, layout
│   ├── src/services/api.js       # Axios client with JWT Authorization header
│   └── src/components/socket/    # Socket.IO client
├── Backend/
│   ├── index.js                  # Express and Socket.IO server entry point
│   ├── route/                    # HTTP routes
│   ├── control/                  # Request handlers and app logic
│   ├── model/                    # Mongoose models
│   ├── middleware/               # JWT verification
│   ├── config/connectdb.js       # MongoDB connection
│   ├── socket/socket.js          # Live chat events and message persistence
│   └── uploads/                  # Uploaded skill certificates
└── README.md
```

## User flow

```text
Sign up or log in (email/password or Google)
  -> add skills to learn and teach, and set preferences
  -> home shows matching people; search can find others
  -> open a person's profile, view skills and reviews
  -> set teaching availability / request an available slot
  -> teacher receives the booking request
  -> chat in real time; teacher can create a Google Calendar/Meet session
  -> view scheduled sessions and leave feedback
```

The home recommendations compare a user's `toLearnPreferences` with other users' `canTeachPreferences`, and vice versa. Booking requests and scheduled meetings are stored separately in MongoDB. Chat messages are sent over Socket.IO and saved in MongoDB.

### Main routes

| Frontend page | Purpose |
| --- | --- |
| `/login`, `/signup` | Authentication |
| `/` | Recommendations and search |
| `/learn`, `/teach`, `/app` | Learning/teaching preferences and skills |
| `/profile`, `/userdetail` | Own profile and another user's profile |
| `/availability`, `/ReceivedRequests`, `/RequestDetails/:id` | Availability and booking requests |
| `/chat`, `/schedule-calendar`, `/sessions` | Messages, calendar, session history |

The API is mounted mostly at `/` (for example `/login`, `/recommendations/:id`, `/bookings`). Google redirect auth uses `/auth`, meetings use `/meet`, chat history uses `/chat`, and reviews use `/feedback`. Most API endpoints require a JWT sent as `Authorization: Bearer <token>`.

## Run locally

Prerequisites: Node.js and npm, plus a reachable MongoDB instance. The repo has separate npm projects in `Backend` and `Frontend`.

1. Create `Backend/.env` with the values for your local setup:

   ```dotenv
   MONGO_URI=mongodb://127.0.0.1:27017/skillswap
   PORT=5000
   JWT_SECRET=replace-with-a-long-random-secret
   SESSION_SECRET=replace-with-another-long-random-secret
   FRONTEND_ORIGIN=http://localhost:5173
   GOOGLE_CLIENT_ID=your-google-oauth-client-id
   CLIENT_SECRET=your-google-oauth-client-secret
   REDIRECT_URI=http://localhost:5000/auth/callback
   ```

   Email/password login can be tried without Google credentials. Google sign-in and Meet scheduling need a configured Google OAuth client and the Calendar API. The separate redirect based `/auth/login` route also reads `CLIENT_ID`; set it to the same OAuth client ID if using that route. Register the callback URI in Google Cloud for redirect based login.

2. Create `Frontend/.env.development`:

   ```dotenv
   VITE_API_URL=http://localhost:5000
   VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id
   ```

   `VITE_API_URL` is used by both Axios and Socket.IO. The Google client ID is needed for the popup login button.

3. In one PowerShell terminal, start MongoDB if it is local, then start the API:

   ```powershell
   cd C:\Work\SkillSwap\Backend
   npm ci
   npm start
   ```

4. In another terminal, start the frontend:

   ```powershell
   cd C:\Work\SkillSwap\Frontend
   npm ci
   npm run dev
   ```

5. Open `http://localhost:5173`. The API listens on `http://localhost:5000` by default. Keep both terminals running.

The backend's `npm start` runs `index.js`. For a production frontend bundle, run `npm run build` inside `Frontend`; output goes to `Frontend/dist`.

## Current implementation notes

- Certificates are written to `Backend/uploads`, so that directory must exist and be writable when uploading skills.
- The popup Google sign-in path (`POST /auth/google`) and redirect path (`GET /auth/login`) are separate implementations. Meeting scheduling expects the popup path's stored refresh token.
- The frontend build currently succeeds, but Vite reports an unresolved `IntroBackground.jpg` reference and a large JavaScript bundle. These warnings do not stop the build.
