# Expense Tracker

![License](https://img.shields.io/github/license/DEVS-shakti/expense-tracker)
![Last Commit](https://img.shields.io/github/last-commit/DEVS-shakti/expense-tracker)
![Stars](https://img.shields.io/github/stars/DEVS-shakti/expense-tracker)
![Issues](https://img.shields.io/github/issues/DEVS-shakti/expense-tracker)
![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?logo=vite&logoColor=white)

Track income, expenses, budgets, insights, and shared bills in one React + Firebase app. The project now includes a roommate split flow that works in two modes:

- Signed-in mode with Firebase persistence
- Guest mode with local browser storage

Roommates do not need their own account to be added to a split.

## Highlights

- Email/password and Google authentication
- Transaction dashboard with filters and quick-add flows
- Category and monthly budget management
- Insights and visual spending summaries
- Profile and account utilities
- Roommate bill splitting with equal/custom shares
- Guest-friendly roommate splitting with local persistence
- Responsive UI built with Tailwind CSS

## Demo Media

### Screenshots

| Screen | Preview |
| --- | --- |
| Dashboard | ![Dashboard](public/demo/dashboardimg.png) |
| Dashboard Dark | ![Dashboard Dark](public/demo/darkdash.png) |
| Profile | ![Profile](public/demo/profile.png) |
| Profile Dark | ![Profile Dark](public/demo/profiledark.png) |

### Video Walkthroughs

- [Dashboard demo](public/demo/dashboard-view.mp4)
- [Budget demo](public/demo/budgetview.mp4)
- [Category demo](public/demo/categoryview.mp4)
- [Transaction demo](public/demo/transactionview.mp4)

## Core Features

### Personal finance

- Add income and expense transactions
- Track monthly cash flow
- Organize entries by category
- Manage monthly budgets
- Review spending insights

### Shared expense workflow

- Add roommates, friends, or flatmates without requiring them to register
- Create splits from existing expense entries
- Add a quick expense directly inside the split page
- Split equally or assign custom amounts, with or without your own share
- Mark shares as settled
- Copy reminder text for pending balances

## Routes

- `/` landing page
- `/login` login
- `/register` register
- `/roommate-splits` public roommate split workspace
- `/dashboard` dashboard overview
- `/dashboard/transactions` transactions
- `/dashboard/categories` categories
- `/dashboard/budgets` budgets
- `/dashboard/insights` insights
- `/dashboard/profile` profile

## Tech Stack

| Layer | Tech |
| --- | --- |
| Frontend | React 19, React Router, Tailwind CSS |
| Backend | Firebase Authentication, Firestore |
| Charts | Recharts, Chart.js |
| Tooling | Vite, ESLint, Prettier |

## Getting Started

You need [Node.js](https://nodejs.org) 20 or newer (22 recommended).

```bash
git clone https://github.com/DEVS-shakti/expense-tracker.git
cd expense-tracker
npm install
npm run dev
```

The app runs on `http://localhost:5173`.

The public pages and guest roommate splitting work straight away. Login and the dashboard need your own Firebase project, described next.

## Firebase Setup

1. Create a project in the [Firebase Console](https://console.firebase.google.com).
2. In **Authentication**, enable **Email/Password**. Enable **Google** too if you want Google sign-in.
3. In **Authentication > Settings > Authorized domains**, check that `localhost` is listed and add it if not. Add your website's domain when you publish it.
4. Create a **Firestore Database**.
5. In **Firestore Database > Rules**, replace the contents with [`firestore.rules`](firestore.rules) and click **Publish**. If the project already has other data, back up its current rules first.
6. In **Project settings > General > Your apps**, add a web app and keep its config values open.
7. Copy the example settings file and fill in those values:

   ```bash
   cp .env.example .env
   ```

8. Restart `npm run dev` and register an account.

If a required setting is missing, the login page names it.

## Environment Variables

[`.env.example`](.env.example) lists every setting with a short explanation.

| Settings | Needed for |
| --- | --- |
| `VITE_FIREBASE_*` | Login and saved data. `VITE_FIREBASE_MEASUREMENT_ID` is optional |
| `VITE_ASSISTANT_API_BASE` | Only when the AI server is hosted elsewhere |
| `GEMINI_API_KEY`, `FIREBASE_SERVICE_ACCOUNT` | The optional AI server |

Do not commit `.env`. When you publish the site, add the `VITE_` settings at your hosting provider before building.

## AI Server (optional)

Without this server, the in-app assistant falls back to simple keyword answers.

`server_index.js` checks the user's Firebase login, reads their data and asks Google Gemini. To run it locally:

1. Set `GEMINI_API_KEY` and `FIREBASE_SERVICE_ACCOUNT` in `.env`. The service account must come from the same Firebase project as the `VITE_FIREBASE_*` settings.
2. Start the server in a second terminal:

   ```bash
   npm run start:server
   ```

It listens on port 4000, and `npm run dev` forwards `/api` requests to it.

Keep both values secret: the service account gives full access to your Firebase data.

## Scripts

- `npm run dev` start local development server
- `npm run build` create production build
- `npm run preview` preview the production build
- `npm run start:server` start the optional AI server
- `npm run lint` run ESLint
- `npm test` run the tests once
- `npm run test:watch` re-run the tests as you edit
- `npm run test:emulator` test saving from two tabs at once against the Firestore emulator (needs Java and downloads the emulator on first use)

## Project Structure

```text
src/
  components/
  context/
  data/
  firebase/
  layouts/
  pages/
  routes/
  services/
  utils/
public/
  demo/
README.md
```

## Recent Update

- Updated the roommate split page UI/UX
- Removed the account requirement for using roommate splits
- Added guest-mode local storage support for shared expenses
- Rewrote the README to include real project media and current features

## License

MIT. See [LICENSE](LICENSE).
