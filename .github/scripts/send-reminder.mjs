// Sends the daily reminder push. The service worker composes the actual text from on-device data,
// so nothing about your workouts ever leaves your phone.
import webpush from 'web-push';

const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, PUSH_SUBSCRIPTION } = process.env;
if (!VAPID_PRIVATE_KEY || !PUSH_SUBSCRIPTION) {
  console.log('Reminder not configured yet: add VAPID_PRIVATE_KEY and PUSH_SUBSCRIPTION repository secrets.');
  process.exit(0);
}

webpush.setVapidDetails('https://github.com/maximuserickson4-png/World-of-Workout', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

try {
  const sub = JSON.parse(PUSH_SUBSCRIPTION);
  const res = await webpush.sendNotification(sub, JSON.stringify({ type: 'daily' }), { TTL: 6 * 3600, urgency: 'normal' });
  console.log('Reminder sent, status', res.statusCode);
} catch (err) {
  console.error('Push failed:', err.statusCode || '', err.body || err.message);
  if (err.statusCode === 404 || err.statusCode === 410) {
    console.error('The phone subscription expired. Open the app → Journal → Set up daily reminder, then update PUSH_SUBSCRIPTION.');
  }
  process.exit(1);
}
