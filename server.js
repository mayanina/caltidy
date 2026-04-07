import express from 'express';
import multer from 'multer';
import Anthropic from '@anthropic-ai/sdk';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import crypto from 'crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });
const client = new Anthropic();

app.use(express.json());
app.use(express.static(join(__dirname, 'public')));

const SYSTEM_PROMPT = `You are a calendar assistant. Extract all calendar events from the provided content.

Today's date is ${new Date().toISOString().split('T')[0]}. If a year is not specified for an event, assume it is the current calendar year. If the month and day have already passed this year, use next year.

Return ONLY a JSON array of events. Each event object must have these exact fields:
- id: a unique short string identifier
- title: the formatted event title (apply the rules above for the event type)
- date: "YYYY-MM-DD" format
- startTime: "HH:MM" in 24-hour format, or null for all-day events
- endTime: "HH:MM" in 24-hour format, or null if not specified or all-day
- allDay: boolean
- location: location string or null
- notes: extra information or null
- hasReminder: boolean — true if the event type rules specify a reminder (7 PM the night before)

Return ONLY a valid JSON array. No markdown code blocks, no explanation — just raw JSON starting with [ and ending with ].`;

app.post('/api/extract', upload.single('file'), async (req, res) => {
  try {
    const text = req.body.text || '';
    const file = req.file;

    if (!file && !text.trim()) {
      return res.status(400).json({ error: 'No content provided' });
    }

    const contentParts = [];

    if (file) {
      const base64 = file.buffer.toString('base64');
      if (file.mimetype === 'application/pdf') {
        contentParts.push({
          type: 'document',
          source: { type: 'base64', media_type: 'application/pdf', data: base64 },
        });
      } else if (file.mimetype.startsWith('image/')) {
        contentParts.push({
          type: 'image',
          source: { type: 'base64', media_type: file.mimetype, data: base64 },
        });
      }
    }

    if (text.trim()) {
      contentParts.push({ type: 'text', text: text.trim() });
    }

    contentParts.push({
      type: 'text',
      text: 'Extract all calendar events from the content above and return them as a JSON array following the rules and format specified.',
    });

    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 8096,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: contentParts }],
    });

    const responseText = response.content[0].text.trim();
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);

    if (!jsonMatch) {
      console.error('Raw Claude response:', responseText);
      return res.status(500).json({ error: 'Could not parse events from response', raw: responseText });
    }

    const events = JSON.parse(jsonMatch[0]);
    events.forEach((e) => { if (!e.id) e.id = crypto.randomUUID(); });

    res.json({ events });
  } catch (err) {
    console.error('Extract error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/edit-events', async (req, res) => {
  const { events, instruction } = req.body;
  if (!Array.isArray(events) || !instruction) {
    return res.status(400).json({ error: 'Missing events or instruction' });
  }

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 8096,
      system: `You are a calendar assistant. The user will give you a list of calendar events as JSON and an instruction to modify them.
Apply the instruction to the events and return the updated array.
Keep all existing fields on each event (id, title, date, startTime, endTime, allDay, location, notes, hasReminder, selected).
Only change what the instruction asks. Return ONLY a valid JSON array — no markdown, no explanation.`,
      messages: [{
        role: 'user',
        content: `Events:\n${JSON.stringify(events, null, 2)}\n\nInstruction: ${instruction}`,
      }],
    });

    const text = response.content[0].text.trim();
    const match = text.match(/\[[\s\S]*\]/);
    if (!match) return res.status(500).json({ error: 'Could not parse response' });

    res.json({ events: JSON.parse(match[0]) });
  } catch (err) {
    console.error('Edit error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/generate-ics', (req, res) => {
  const { events } = req.body;

  if (!Array.isArray(events) || events.length === 0) {
    return res.status(400).json({ error: 'No events provided' });
  }

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Calendar Helper//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  const now = new Date().toISOString().replace(/[-:.]/g, '').slice(0, 15) + 'Z';

  for (const event of events) {
    const uid = event.uid ? `${event.uid}@calendar-helper` : `${event.id || crypto.randomUUID()}@calendar-helper`;
    const dateCompact = (event.date || '').replace(/-/g, '');

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${uid}`);
    lines.push(`SEQUENCE:${event.sequence || 0}`);
    lines.push(`DTSTAMP:${now}`);

    if (event.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${dateCompact}`);
      // DTEND is exclusive for all-day events (next calendar day)
      const d = new Date(event.date + 'T00:00:00');
      d.setDate(d.getDate() + 1);
      const nextDay = d.toISOString().split('T')[0].replace(/-/g, '');
      lines.push(`DTEND;VALUE=DATE:${nextDay}`);
    } else {
      const startTime = (event.startTime || '00:00').replace(':', '') + '00';
      lines.push(`DTSTART:${dateCompact}T${startTime}`);

      if (event.endTime) {
        const endTime = event.endTime.replace(':', '') + '00';
        lines.push(`DTEND:${dateCompact}T${endTime}`);
      } else {
        // Default: 1 hour duration
        const [h, m] = (event.startTime || '00:00').split(':').map(Number);
        const endH = String((h + 1) % 24).padStart(2, '0');
        const endM = String(m).padStart(2, '0');
        lines.push(`DTEND:${dateCompact}T${endH}${endM}00`);
      }
    }

    lines.push(`SUMMARY:${escapeIcs(event.title || 'Untitled Event')}`);
    if (event.location) lines.push(`LOCATION:${escapeIcs(event.location)}`);
    if (event.notes) lines.push(`DESCRIPTION:${escapeIcs(event.notes)}`);

    // Reminder: 7 PM the night before
    if (event.hasReminder && !event.allDay) {
      const reminderDt = getReminderDatetime(event.date);
      lines.push('BEGIN:VALARM');
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:Reminder: ${escapeIcs(event.title || 'Event')}`);
      lines.push(`TRIGGER;VALUE=DATE-TIME:${reminderDt}`);
      lines.push('END:VALARM');
    }

    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');

  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="events.ics"');
  res.send(lines.join('\r\n'));
});

function escapeIcs(str) {
  return String(str)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '');
}

function getReminderDatetime(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  // 7 PM the day before
  const d = new Date(year, month - 1, day - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dy = String(d.getDate()).padStart(2, '0');
  return `${y}${m}${dy}T190000Z`;
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Calendar Helper running at http://localhost:${PORT}`);
});
