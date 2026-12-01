# TripBook

A group trip-planning app for friends. Everyone in a trip can plan the days together, pin places on a map, record spending and see who owes whom, keep photos with their location, and get a reminder before the trip starts.

ICT 304 final project 
Student: KONG, Kimleang

## The problem

When friends travel together, one person usually does all the planning, the schedule is scattered across chats, nobody knows who paid for what, and photos end up on many phones. TripBook keeps the plan, the money, and the memories of a trip in one shared place.

## Features

| Feature | What it does |
| --- | --- |
| Accounts | Sign up, log in, stay logged in after restarting the app |
| My Trips | Create, edit, cancel, and delete trips. Status (Upcoming, Ongoing, Past, Cancelled) is worked out from the dates. Filters are remembered |
| Invite and members | Join a trip by typing a 6-character code or scanning a QR code. The creator is the organizer |
| Day plans | Plans grouped by day and sorted by time, with an activity log of notes on each plan |
| Map | Full-screen location picker (search, tap, My location, or paste a Google Maps link). Get directions in Google Maps or Apple Maps |
| Spending and budget | Record who paid and who shares each cost. Budget table, per-person balance, and Settle up with the fewest payments |
| Photos | Take or pick a photo for a plan. It is compressed, uploaded, and saved with its GPS location. Full-screen viewer with pinch to zoom |
| Calendar and reminders | Calendar with trip days marked. A local notification 3 days before each trip |
| Suggested plans | Ready-made Cambodia trips. Double-tap to like, and "Take this plan" copies one into your own trip |
| Settings | Light, dark, or system theme, and trip reminders on or off |

## Tech stack

- React Native with Expo (SDK from `package.json`), JavaScript (JSX)
- Expo Router: stack, tabs, and drawer navigation
- Appwrite Cloud: authentication, database, and file storage
- expo-camera, expo-image-picker, expo-image-manipulator, expo-location, expo-notifications
- react-native-maps, react-native-calendars, react-native-qrcode-svg
- react-native-gesture-handler and react-native-reanimated for gestures and animation
- AsyncStorage for settings, filters, and likes saved on the phone

## Run it

1. Install Node.js 20 or newer and the Expo Go app on your phone.
2. Install the packages:
   ```
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in your Appwrite endpoint and project ID.
4. Set up Appwrite (see the next section).
5. Start the app and scan the QR code with your phone:
   ```
   npx expo start
   ```

## Appwrite setup

- **Platform:** Apple (iOS) with bundle ID `host.exp.Exponent` for testing in Expo Go.
- **Auth:** Email and password enabled.
- **Database** `tripbook_v2` with these tables:

| Table | One row is | Main columns |
| --- | --- | --- |
| trips | a trip | title, fromPlace, destination, startDate, endDate, note, coverFileId, ownerId, inviteCode (unique), cancelled |
| members | a person in a trip | tripId, userId, name |
| plans | an activity on a day | tripId, day, title, time (HH:MM), note, placeName, latitude, longitude, createdBy, createdByName |
| planlogs | a note on a plan | tripId, planId, userId, userName, text |
| spendings | a payment | tripId, planId (empty = outside plan), title, payerId, payerName, amount, splitWith (array), createdBy |
| photos | a photo | tripId, planId, fileId, userId, userName, latitude, longitude, note |

- **Indexes:** key indexes on `tripId` (members, plans, planlogs, spendings, photos), `userId` (members), `planId` (planlogs, spendings, photos), and a unique index on `trips.inviteCode`.
- **Permissions:** each table allows All users (logged in) to create, read, update, and delete.
- **Storage:** bucket `photos` (jpg, jpeg, png, up to 5 MB). All users can create, read, update, and delete. Any can read, so images display by URL.

## Project structure

```
src/
  app/          screens only (Expo Router file-based routes)
  components/   reusable UI: ui/, trip/, suggested/
  context/      shared state: Auth, Theme, Likes
  lib/          talking to Appwrite and business logic (one file per feature)
  data/         suggested trip plans (content)
  theme/        design tokens: colors, spacing, font sizes
```

Screens stay thin: they show data and react to taps. All database calls and calculations live in `src/lib`. For example, `src/lib/settle.js` holds the split and who-pays-whom math.

## Design decisions

- **One source of truth for money.** Each spending is stored once. The plan screen, the budget table, and the trip's Spent total are all calculated from the same rows.
- **Exact money math.** Amounts are shown in dollars, but splits are calculated in whole cents. Leftover cents go to the first people, so the shares always add up to the real total.
- **Sync on refresh, not real time.** Screens load fresh data when they open, on pull to refresh, and when the app returns from the background. This was a deliberate choice to keep the project reliable.
- **Permissions: check first, ask once, respect the answer.** Camera, location, and notifications use one shared helper (`src/lib/permissions.js`). If the user says no, the app still works and explains how to turn it on in Settings.

## Known limitations and future work

- **Authorization is enforced in the app.** Any logged-in user could technically read other trips' data through the API. The next step is Appwrite Teams (one team per trip) with row-level permissions and a server function.
- Updates are not real time. Appwrite Realtime could push changes instantly.
- Likes and reminders are stored on the phone, not in the cloud.
- Place search uses a free OpenStreetMap-based service, so small places may be missing. Pasting a Google Maps link always works.
- Group chat and biometric app lock were planned but not built.

## Lessons used

See [LESSONS_USED.md](LESSONS_USED.md) for which course lesson is used where.

## Credits

Suggested-plan photos: [add credits, or "Photos by the author"].