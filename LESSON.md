# Lessons used in TripBook

| Lesson | Where it is used |
| --- | --- |
| Flexbox and core components | Every screen (View, Text, TextInput, Pressable, ScrollView, FlatList, Image, Switch, Modal) |
| Props and state | Forms with validation, filter chips, split-with choices, the plan activity log |
| Reusable components | `src/components/ui` (AppText, Button, Input, Card, Chip, Screen, DateField, TimeField, SwipeDelete), TripCard, TripForm, PlanForm, PlanCard, SpendingForm, SpendingMatrix, MemberRow, InviteCard, PhotoGrid, PhotoViewer, SuggestedCard |
| Stack navigation and multiple screens | `src/app/trip/` and `src/app/suggested/` screens open on top of the tabs |
| Transitions | Slide-in for detail screens, modal slide-up for New trip and Join |
| Expo Router | File-based routes in `src/app`, a route guard in `_layout.jsx` |
| Tabs and drawer | `(drawer)` side menu around the `(tabs)` bottom tabs |
| Design tokens | `src/theme/tokens.js`: colors, spacing, radius, font sizes |
| Theme and adaptive UI | `ThemeContext`: system, light, and dark modes with `useColorScheme` |
| Shared state (Context) | AuthContext, ThemeContext, LikesContext |
| Gestures | Swipe to delete a spending, double-tap to like, pinch to zoom and pan a photo |
| Pan coordinates | PhotoViewer uses translation values to move a zoomed photo |
| Animation as communication | Heart pop on like, heart button bounce, zoom and reset with `withTiming` |
| CRUD | Trips, plans, notes, spendings, and photos in Appwrite |
| AsyncStorage and useEffect | Theme, trip filter, reminder setting, and liked plans saved on the phone |
| Cloud storage (Appwrite) | Database `tripbook_v2` and the `photos` storage bucket |
| App lifecycle | `useFocusEffect` reloads screens, and `AppState` reloads the calendar when the app returns |
| Authentication and restoring sessions | `account.get()` in AuthContext keeps the user logged in |
| Least privilege and authorization | Only the organizer edits or deletes a trip. Plans, spendings, and photos can only be changed by their creator or the organizer |
| Camera and barcode scanning | QR invite scanner (expo-camera), taking plan photos |
| File management | Image picking, compression to JPEG, upload to Storage, bundled suggested-plan pictures |
| Photo geotags | GPS from photo EXIF, or the phone's location for camera photos |
| Maps and geolocation | Location picker, trip map pins, reverse geocoding, Get directions |
| Local notifications | A trip reminder 3 days before, a test reminder, tapping a reminder opens the trip |
| Check first, ask once, respect the answer | `src/lib/permissions.js`, used for camera, location, and notifications, with an Open settings fallback |
| Networking (fetch, JSON) | Place search, following short Google Maps links |
| Privacy | Reminders removed on logout, `.env` kept out of GitHub, the QR only accepts TripBook codes |
| Business logic in its own file | `src/lib/settle.js` (split with rounding, balances, settle up) |