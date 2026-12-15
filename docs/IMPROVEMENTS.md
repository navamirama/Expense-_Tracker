# Improvements summary

What changed in this project in December 2026, why, and what is left to do.

## What changed

### Transactions

| Before | Now | Where |
| --- | --- | --- |
| Editing moved the date back a day in timezones ahead of UTC, such as India | The date stays the same | `src/utils/dateUtils.js` and the pages that use it |
| Editing could replace the category with the first one in the list | The saved category is kept, even if it was deleted | `src/pages/Transaction.jsx` |

### Roommate splits

| Before | Now | Where |
| --- | --- | --- |
| An equal split left out the person who paid | "Include me" is on by default: 900 with two roommates is 300 each | `src/utils/splitShares.js` |
| Guest data disappeared after a refresh in development | It is kept | `src/pages/RoommateSplitPage.jsx` |
| The database rules did not allow the collections the app uses | Rules added for `roommates` and `roommateSplits` | `firestore.rules` |
| Failed requests showed nothing | A message explains what failed | `src/pages/RoommateSplitPage.jsx` |

### Login

| Before | Now | Where |
| --- | --- | --- |
| Every failure looked like a wrong password | Each problem has its own message | `src/utils/authErrors.js` |
| A locked-out user could not reset their password | "Forgot password?" on the login page | `src/components/Auth/LoginForm.jsx` |
| Only disabled buttons stopped repeated requests | The forms check for themselves too | `src/components/Auth/` |

### Setup and privacy

| Before | Now | Where |
| --- | --- | --- |
| Without a `.env`, the app used the original owner's Firebase project | It only uses the project you set. Public pages and guest splits work without one | `src/firebase/app.js` |
| `.env.example` and `.gitignore` were missing | Both added, with setup steps in the README | Project root |
| The original owner's ad script loaded before cookie consent | The script and the owner's email address are removed | `index.html` and the public pages |
| The cookie banner covered buttons and was hard to read in dark mode | It is compact, readable, and leaves room to scroll | `src/components/CookieConsentBanner.jsx` |

### Reliability

| Before | Now | Where |
| --- | --- | --- |
| The AI server crashed on startup | It starts | `server_index.js` |
| Blocked or full browser storage gave a blank page | The app keeps working, and guests are warned that data is not saved | Theme, cookie banner, roommate page and assistant |
| Unknown addresses gave a blank page | "Page not found" | `src/pages/NotFoundPage.jsx` |
| The add button covered the assistant button | Both can be used | `src/layouts/DashboardLayout.jsx`, Dashboard and Budgets pages |

## Good to know when changing the code

- **Dates:** use the helpers in `src/utils/dateUtils.js`, never `toISOString()`, which can return the wrong day. Transaction dates are saved at midday local time on purpose.
- **Splits:** the payer's share is saved as `myShare`, apart from `participants`. Everyone in `participants` owes money, so balances and reminders must not include `myShare`. Splits saved earlier have no `myShare`.
- **Login messages:** a wrong email and a wrong password show the same text on purpose, and so does a reset request for an unknown email. This keeps the login page from revealing who has an account.
- **Secrets:** never add `VITE_` to the name of a secret in `.env`. Those values end up in the public website.
- **Database rules:** changes to `firestore.rules` only take effect once published in the Firebase Console.

## What was tested

The changes were tested in a browser with a stand-in for Firebase, in several timezones and screen sizes. Login was tested with the real Firebase library and simulated replies.

Not yet tested against the real services:

- [ ] Signed-in roommate splits with the published rules
- [ ] Password reset emails
- [ ] Google sign-in
- [ ] AI answers from Gemini

## Known limits

- Dates and categories that had already changed before the fix are not restored.
- Transactions saved before the fix are still stored at midnight until they are edited. In another timezone they can show a day early, and an AI server running in UTC can count an entry from the 1st in the previous month.

## What is left

Before publishing your own version:

- [ ] Create a Firebase project and publish `firestore.rules`. The README has the steps
- [ ] Set your website address in `src/seo/siteConfig.js`, `index.html`, `public/sitemap.xml` and `public/robots.txt`. Search engine links currently point to GitHub and the original owner's site
- [ ] Replace the original owner's GitHub and Instagram links on the Contact and About pages, and the assistant's introduction
- [ ] Remove the remaining AdSense wording, or load ads only after consent
- [ ] Host the AI server, if you want AI answers on the live site

Keep the `LICENSE` file: the MIT License requires the original copyright notice to stay with the code.

Later improvements:

- [ ] Make the selected split type readable in dark mode
- [ ] Move the repeated date and currency helpers into shared files
- [ ] Make the email preferences form save, or remove it
- [ ] Add a way to send the verification email that the Profile page asks for
- [ ] Remove the unused `chart.js` package
- [ ] Choose one name: the app is called both "TrackExpense" and "ExpenseTrack"
