/**
 * Seeds a demo firm with realistic MVA conversations so the app demos well with
 * zero live traffic.
 *
 *   npm run seed-demo
 *
 * Idempotent: it deletes and recreates the demo firm's leads each run, so you
 * can re-run it freely. It only ever touches the firm named DEMO_FIRM_NAME —
 * real firms and their leads are never read or modified.
 *
 * Timestamps are generated relative to "now" so the list always looks live.
 * Every status, tag, and event type used here is one the real engine writes
 * (see the engine's inbound.ts / ingestion.ts) — no invented vocabulary, so the
 * UI is exercised against shapes it will actually meet in production.
 */

import { createClient } from '@supabase/supabase-js';

const DEMO_FIRM_NAME = 'Demo — Whitmore Injury Law';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_KEY;

if (!url || !key) {
  console.error(
    '\n✗ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_KEY.\n' +
      '  Fill them in .env.local, then re-run: npm run seed-demo\n',
  );
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false } });

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const now = Date.now();

/** ISO timestamp `ms` milliseconds before now. */
const ago = (ms) => new Date(now - ms).toISOString();

/**
 * Each conversation is authored as a script: the lead's details plus an ordered
 * list of messages, each with a millisecond offset from the lead's creation.
 * Writing them this way keeps the dialogue readable and the timestamps
 * internally consistent.
 */
const CONVERSATIONS = [
  // ── 1. Qualified happy path — the outcome the product exists to produce ──
  {
    first_name: 'Marcus',
    phone: '+13105550147',
    state: 'California',
    source: 'website_form',
    status: 'call_requested',
    accident_date: '2026-07-09',
    accident_description: 'Rear-ended on the 405 near Culver City, stopped in traffic.',
    tags: [],
    createdAgo: 2 * HOUR,
    firstTouchSeconds: 0.8,
    touch_count: 1,
    messages: [
      { dir: 'outbound', at: 800, body: "Hi Marcus, this is Dana with Whitmore Injury Law. We got your message about the accident on the 405 — are you okay?" },
      { dir: 'inbound', at: 4 * MINUTE, body: 'yeah im ok. neck and shoulder are pretty sore though' },
      { dir: 'outbound', at: 4 * MINUTE + 40_000, body: "Sorry to hear that — neck and shoulder pain after a rear-end is common and worth taking seriously. Have you been seen by a doctor or gone to urgent care yet?" },
      { dir: 'inbound', at: 9 * MINUTE, body: 'went to urgent care saturday, they did xrays and said soft tissue. following up with my primary this week' },
      { dir: 'outbound', at: 9 * MINUTE + 35_000, body: "Good — getting seen early matters a lot. And just to confirm, you haven't signed with another firm about this?" },
      { dir: 'inbound', at: 13 * MINUTE, body: 'no youre the first ive talked to' },
      { dir: 'outbound', at: 13 * MINUTE + 30_000, body: "Perfect. One of our attorneys can walk you through what your claim looks like — no cost, about 15 minutes. Would later today or tomorrow morning work better?" },
      { dir: 'inbound', at: 21 * MINUTE, body: 'tomorrow morning works. before 11 if possible' },
      { dir: 'outbound', at: 21 * MINUTE + 30_000, body: "Booked — tomorrow at 9:30am, and you'll get a confirmation text. Thanks Marcus, you're in good hands." },
    ],
  },

  // ── 2. Escalated severe — the case a human must touch immediately ──
  {
    first_name: 'Rosa',
    phone: '+16195550188',
    state: 'California',
    source: 'website_form',
    status: 'escalated',
    accident_date: '2026-07-18',
    accident_description: 'T-boned at an intersection in Chula Vista. Airbags deployed.',
    tags: ['ESCALATE_SEVERE_NO_TREATMENT'],
    createdAgo: 5 * HOUR,
    firstTouchSeconds: 1.1,
    touch_count: 1,
    messages: [
      { dir: 'outbound', at: 1100, body: "Hi Rosa, this is Dana with Whitmore Injury Law. We received your message about the accident in Chula Vista — how are you doing?" },
      { dir: 'inbound', at: 6 * MINUTE, body: 'not good honestly. the other car ran the light and hit my drivers side. airbags went off' },
      { dir: 'outbound', at: 6 * MINUTE + 40_000, body: "That sounds frightening — I'm glad you're able to message. Were you taken to the hospital, or checked by paramedics at the scene?" },
      { dir: 'inbound', at: 11 * MINUTE, body: 'they wanted to take me but i didnt go, no insurance. my ribs hurt when i breathe and my left arm is numb' },
      { dir: 'outbound', at: 11 * MINUTE + 25_000, body: "Rosa, numbness in your arm and pain when breathing after airbag deployment are things a doctor needs to look at today — please don't wait on that. Cost shouldn't stop you; there are options and we can talk you through them." },
      { dir: 'outbound', at: 12 * MINUTE, body: "I'm bringing in someone from our team right now so you're talking to a person, not a screen. They'll reach out to you within a few minutes." },
    ],
  },

  // ── 3. Mid-chase non-responder — cadence running, nobody has replied ──
  {
    first_name: 'Tyler',
    phone: '+14155550132',
    state: 'California',
    source: 'website_form',
    status: 'in_progress',
    accident_date: '2026-07-15',
    accident_description: 'Sideswiped changing lanes on the Bay Bridge approach.',
    tags: [],
    createdAgo: 3 * DAY,
    firstTouchSeconds: 0.9,
    touch_count: 3,
    nextTouchIn: 19 * HOUR,
    messages: [
      { dir: 'outbound', at: 900, body: "Hi Tyler, this is Dana with Whitmore Injury Law. We got your message about the accident on the Bay Bridge approach — are you doing alright?" },
      { dir: 'outbound', at: 1 * DAY, body: "Hi Tyler — just following up on the accident. If you're hurt, the first few days matter for both your recovery and your claim. Happy to answer any questions." },
      { dir: 'outbound', at: 2 * DAY + 3 * HOUR, body: "Tyler, still here whenever you're ready. Even a quick note on how you're feeling helps us know whether there's anything worth pursuing." },
    ],
  },

  // ── 4. Opt-out — STOP honored absolutely, cadence halted ──
  {
    first_name: 'Denise',
    phone: '+12135550164',
    state: 'California',
    source: 'website_form',
    status: 'opted_out',
    accident_date: '2026-07-12',
    accident_description: 'Parking lot collision in Pasadena, low speed.',
    tags: [],
    createdAgo: 4 * DAY,
    firstTouchSeconds: 1.4,
    touch_count: 2,
    messages: [
      { dir: 'outbound', at: 1400, body: "Hi Denise, this is Dana with Whitmore Injury Law. We got your message about the parking lot accident in Pasadena — how are you feeling?" },
      { dir: 'outbound', at: 1 * DAY + 2 * HOUR, body: "Hi Denise — following up on the accident. Let me know if you have any questions, no pressure either way." },
      { dir: 'inbound', at: 1 * DAY + 5 * HOUR, body: 'STOP' },
      { dir: 'outbound', at: 1 * DAY + 5 * HOUR + 4000, body: "You're unsubscribed and won't get any more texts from us. If you ever want to pick this back up, you can reply START." },
    ],
  },

  // ── 5. Disqualified, already represented — closed cleanly, no chasing ──
  {
    first_name: 'Ahmed',
    phone: '+19165550119',
    state: 'California',
    source: 'website_form',
    status: 'disqualified',
    accident_date: '2026-06-28',
    accident_description: 'Rear-ended at a light in Sacramento.',
    tags: ['ESCALATE_SEVERE_REPRESENTED'],
    createdAgo: 6 * DAY,
    firstTouchSeconds: 1.0,
    touch_count: 1,
    messages: [
      { dir: 'outbound', at: 1000, body: "Hi Ahmed, this is Dana with Whitmore Injury Law. We got your message about the accident in Sacramento — are you okay?" },
      { dir: 'inbound', at: 17 * MINUTE, body: "im alright, some back pain. i should mention i already signed with another firm last week" },
      { dir: 'outbound', at: 17 * MINUTE + 30_000, body: "Thanks for telling me, Ahmed — that's important and it means we shouldn't step on your current representation. Stick with your attorney and keep up with the back treatment. Best of luck with the claim." },
    ],
  },

  // ── 6. Qualified, booked after a chase — proves the follow-up earns its keep ──
  {
    first_name: 'Priya',
    phone: '+16505550173',
    state: 'California',
    source: 'website_form',
    status: 'qualified',
    accident_date: '2026-07-11',
    accident_description: 'Hit by a delivery van while stopped in San Mateo.',
    tags: [],
    createdAgo: 2 * DAY,
    firstTouchSeconds: 0.7,
    touch_count: 2,
    messages: [
      { dir: 'outbound', at: 700, body: "Hi Priya, this is Dana with Whitmore Injury Law. We got your message about being hit by the delivery van in San Mateo — how are you holding up?" },
      { dir: 'outbound', at: 1 * DAY + 1 * HOUR, body: "Hi Priya — following up on the accident. If you're sore or have had to miss work, those are both things worth talking through." },
      { dir: 'inbound', at: 1 * DAY + 3 * HOUR, body: "sorry, been a week. yes im sore and i missed 3 days of work already" },
      { dir: 'outbound', at: 1 * DAY + 3 * HOUR + 40_000, body: "No apology needed. Missed work and ongoing soreness both matter for a claim like this. Have you seen a doctor about it?" },
      { dir: 'inbound', at: 1 * DAY + 3 * HOUR + 22 * MINUTE, body: 'yes went to my doctor tuesday, doing physical therapy twice a week now' },
      { dir: 'outbound', at: 1 * DAY + 3 * HOUR + 23 * MINUTE, body: "That's exactly the right track. Since the van was commercial, there's likely a company policy involved — worth having an attorney look at. Can we set up a short call this week?" },
      { dir: 'inbound', at: 1 * DAY + 4 * HOUR, body: 'yes please. thursday afternoon is best for me' },
      { dir: 'outbound', at: 1 * DAY + 4 * HOUR + 30_000, body: "Thursday at 2pm it is — you'll get a confirmation shortly. Take care of yourself Priya." },
    ],
  },

  // ── 7. Chase exhausted — cadence finished, never replied. Honest dead end ──
  {
    first_name: 'Gregory',
    phone: '+17075550151',
    state: 'California',
    source: 'website_form',
    status: 'chase_exhausted',
    accident_date: '2026-06-24',
    accident_description: 'Motorcycle down after a car merged into his lane in Santa Rosa.',
    tags: [],
    createdAgo: 12 * DAY,
    firstTouchSeconds: 1.2,
    touch_count: 5,
    messages: [
      { dir: 'outbound', at: 1200, body: "Hi Gregory, this is Dana with Whitmore Injury Law. We got your message about going down on your motorcycle in Santa Rosa — are you okay?" },
      { dir: 'outbound', at: 1 * DAY, body: "Hi Gregory — checking in about the accident. Motorcycle injuries are often worse than they first feel, so it's worth getting looked at." },
      { dir: 'outbound', at: 3 * DAY, body: "Gregory, still happy to help whenever you're ready. No pressure at all." },
      { dir: 'outbound', at: 6 * DAY, body: "Following up one more time on the accident — if now isn't the right time, no problem at all." },
      { dir: 'outbound', at: 9 * DAY, body: "This'll be my last message, Gregory. If anything changes, just reply here and we'll pick it right back up. Take care." },
    ],
  },

  // ── 8. Brand new, first touch already out — the "seconds not hours" proof ──
  {
    first_name: 'Chelsea',
    phone: '+18585550196',
    state: 'California',
    source: 'website_form',
    status: 'in_progress',
    accident_date: '2026-07-21',
    accident_description: 'Rear-ended on Balboa Ave in San Diego this morning.',
    tags: [],
    createdAgo: 9 * MINUTE,
    firstTouchSeconds: 0.6,
    touch_count: 1,
    nextTouchIn: 23 * HOUR,
    messages: [
      { dir: 'outbound', at: 600, body: "Hi Chelsea, this is Dana with Whitmore Injury Law. We just got your message about the accident on Balboa Ave — are you okay?" },
      { dir: 'inbound', at: 6 * MINUTE, body: 'i think so, shaken up. my back is starting to hurt' },
      { dir: 'outbound', at: 6 * MINUTE + 30_000, body: "That's very common after a rear-end, and back pain often shows up hours later. Are you somewhere safe right now?" },
    ],
  },
];

async function main() {
  console.log(`\nSeeding demo data into ${url}\n`);

  // 1. Upsert the demo firm. Matching on name keeps re-runs from piling up firms.
  const { data: existingFirm } = await db
    .from('firms')
    .select('id')
    .eq('name', DEMO_FIRM_NAME)
    .maybeSingle();

  let firmId = existingFirm?.id;

  if (!firmId) {
    const { data: created, error } = await db
      .from('firms')
      .insert({
        name: DEMO_FIRM_NAME,
        states_served: ['California'],
        booking_link: 'https://cal.com/gtmpartner/30min',
        intake_phone: '+13105550100',
        public_phone: '+13105550100',
        tone_notes:
          'Warm and plain-spoken. Never promise an outcome. Lead with concern for their wellbeing before anything about the claim.',
        emoji_allowed: false,
        timezone: 'America/Los_Angeles',
        status: 'active',
      })
      .select('id')
      .single();

    if (error) throw error;
    firmId = created.id;
    console.log(`  ✓ created firm "${DEMO_FIRM_NAME}"`);
  } else {
    console.log(`  · firm "${DEMO_FIRM_NAME}" already exists`);
  }

  // 2. Clear this firm's previous demo leads. Messages and events cascade or are
  //    removed explicitly, so re-running never leaves orphans behind.
  const { data: oldLeads } = await db.from('leads').select('id').eq('firm_id', firmId);
  const oldIds = (oldLeads ?? []).map((lead) => lead.id);

  if (oldIds.length > 0) {
    await db.from('events').delete().in('lead_id', oldIds);
    await db.from('messages').delete().in('lead_id', oldIds);
    await db.from('leads').delete().in('id', oldIds);
    console.log(`  ✓ cleared ${oldIds.length} previous demo lead(s)`);
  }

  // 3. Insert each conversation: lead, then its messages and events.
  for (const convo of CONVERSATIONS) {
    const createdAt = ago(convo.createdAgo);
    const createdMs = new Date(createdAt).getTime();
    const firstTouchAt = new Date(createdMs + convo.firstTouchSeconds * 1000).toISOString();

    const { data: lead, error: leadError } = await db
      .from('leads')
      .insert({
        firm_id: firmId,
        phone: convo.phone,
        first_name: convo.first_name,
        source: convo.source,
        state: convo.state,
        accident_description: convo.accident_description,
        accident_date: convo.accident_date,
        status: convo.status,
        tags: convo.tags,
        consent_captured_at: createdAt,
        created_at: createdAt,
        first_touch_at: firstTouchAt,
        touch_count: convo.touch_count,
        next_touch_at: convo.nextTouchIn
          ? new Date(now + convo.nextTouchIn).toISOString()
          : null,
      })
      .select('id')
      .single();

    if (leadError) throw leadError;

    const messages = convo.messages.map((message) => ({
      lead_id: lead.id,
      direction: message.dir,
      body: message.body,
      created_at: new Date(createdMs + message.at).toISOString(),
    }));

    const { error: messageError } = await db.from('messages').insert(messages);
    if (messageError) throw messageError;

    // Events mirror what the engine logs, so the status timeline has real input.
    const events = [
      { lead_id: lead.id, type: 'lead_received', created_at: createdAt, payload: { source: convo.source } },
      { lead_id: lead.id, type: 'first_touch_sent', created_at: firstTouchAt, payload: {} },
    ];

    if (convo.status === 'opted_out') {
      const stop = convo.messages.find((message) => message.body === 'STOP');
      events.push({
        lead_id: lead.id,
        type: 'opt_out',
        created_at: new Date(createdMs + stop.at).toISOString(),
        payload: {},
      });
    }
    if (convo.status === 'escalated') {
      events.push({
        lead_id: lead.id,
        type: 'intake_alert',
        created_at: new Date(createdMs + 12 * MINUTE).toISOString(),
        payload: { reason: convo.tags[0] ?? 'severity' },
      });
    }
    if (convo.status === 'disqualified') {
      events.push({
        lead_id: lead.id,
        type: 'lead_disqualified',
        created_at: new Date(createdMs + 17 * MINUTE + 30_000).toISOString(),
        payload: { reason: 'already_represented' },
      });
    }

    await db.from('events').insert(events);

    console.log(`  ✓ ${convo.first_name.padEnd(8)} ${convo.status.padEnd(16)} ${convo.messages.length} messages`);
  }

  console.log(`\n✓ Seeded ${CONVERSATIONS.length} conversations for "${DEMO_FIRM_NAME}".`);
  console.log(`  Firm id: ${firmId}\n`);
  console.log('  To view them, point your login at this firm:\n');
  console.log(`    update public.app_users set role='firm', firm_id='${firmId}', agency_id=null`);
  console.log(`      where user_id = (select id from auth.users where email = 'YOUR@EMAIL.COM');\n`);
}

main().catch((error) => {
  console.error('\n✗ Seed failed:', error.message ?? error);
  process.exit(1);
});
