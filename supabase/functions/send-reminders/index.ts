// Supabase Edge Function: sends the daily reminder to everyone whose chosen hour is now.
// Called once an hour by pg_cron (see SUPABASE_SETUP.md). Needs these secrets:
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto: address), CRON_SECRET
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2';

const MESSAGES = [
  'የዛሬው ዕለታዊ ፈተና ዝግጁ ነው። ተከታታይ ቀናትዎን ይጠብቁ።',
  'ጥቂት ደቂቃዎች ብቻ፤ ዛሬም ይለማመዱ።',
  'ትናንት ከነበሩበት ዛሬ ትንሽ ይፍጠኑ።',
];

Deno.serve(async (req) => {
  if (req.headers.get('Authorization') !== `Bearer ${Deno.env.get('CRON_SECRET')}`) {
    return new Response('unauthorized', { status: 401 });
  }
  webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT')!, Deno.env.get('VAPID_PUBLIC_KEY')!, Deno.env.get('VAPID_PRIVATE_KEY')!);
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  const { data: due, error } = await db.rpc('due_push_subscriptions');
  if (error) return new Response(error.message, { status: 500 });

  let sent = 0;
  let removed = 0;
  for (const sub of due ?? []) {
    const body = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
    try {
      await webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        JSON.stringify({ title: 'አማርኛን እንጻፍ', body, url: '/daily' }),
        { TTL: 60 * 60 * 6 },
      );
      const today = new Date().toLocaleDateString('en-CA', { timeZone: sub.timezone });
      await db.from('push_subscriptions').update({ last_sent_on: today }).eq('endpoint', sub.endpoint);
      sent++;
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      // 404 / 410: the person turned notifications off or uninstalled; forget the subscription.
      if (status === 404 || status === 410) {
        await db.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
        removed++;
      }
    }
  }
  return Response.json({ sent, removed });
});
