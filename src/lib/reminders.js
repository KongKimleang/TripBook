import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { dateOnly, formatDate } from "./dates";
import { askPermission } from "./permissions";

const KEY = "remindersOn";
const PREFIX = "trip-"; // every trip reminder's ID starts with this, so we can find and replace them
export const DAYS_BEFORE = 3;
export const REMIND_HOUR = 9; // 9:00 AM

// show reminders as a banner even while the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function getRemindersOn() {
  try {
    return (await AsyncStorage.getItem(KEY)) === "on";
  } catch {
    return false;
  }
}

async function saveRemindersOn(on) {
  await AsyncStorage.setItem(KEY, on ? "on" : "off");
}

// turning on: check first, ask once, respect the answer
// returns "granted", "denied", or "blocked"
export async function enableReminders() {
  const status = await askPermission(Notifications.getPermissionsAsync, Notifications.requestPermissionsAsync);
  if (status === "granted") await saveRemindersOn(true);
  return status;
}

export async function disableReminders() {
  await saveRemindersOn(false);
  await cancelTripReminders();
}

export async function cancelTripReminders() {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    all
      .filter((n) => n.identifier.startsWith(PREFIX))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
  );
}

// 3 days before the start date, at 9:00 AM phone time
function reminderTime(trip) {
  const [y, m, d] = dateOnly(trip.startDate).split("-").map(Number);
  return new Date(y, m - 1, d - DAYS_BEFORE, REMIND_HOUR, 0, 0);
}

function reminderContent(trip, test = false) {
  return {
    title: test ? "TripBook reminder (test)" : `${trip.destination} in ${DAYS_BEFORE} days`,
    body: `"${trip.title}" starts on ${formatDate(dateOnly(trip.startDate))}. Check the plan and get ready!`,
    data: { tripId: trip.$id },
  };
}

// removes old trip reminders and schedules fresh ones from the current trip list
// returns how many reminders were scheduled
export async function syncTripReminders(trips) {
  await cancelTripReminders();
  if (!(await getRemindersOn())) return 0;
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return 0;

  const now = new Date();
  let count = 0;
  for (const trip of trips) {
    if (trip.cancelled || trip.status === "cancelled") continue;
    const at = reminderTime(trip);
    if (at <= now) continue; // too late for this trip's reminder
    await Notifications.scheduleNotificationAsync({
      identifier: PREFIX + trip.$id,
      content: reminderContent(trip),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
    });
    count += 1;
  }
  return count;
}

// for the demo: a reminder that arrives in 5 seconds
export async function sendTestReminder(trip) {
  await Notifications.scheduleNotificationAsync({
    content: trip
      ? reminderContent(trip, true)
      : { title: "TripBook reminder (test)", body: "Reminders are working.", data: {} },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 },
  });
}