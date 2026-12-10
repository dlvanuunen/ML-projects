const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

// 1. model: extract only what's in the note
async function extract(content) {
  const res = await fetch("http://localhost:11434/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "granite4.1:3b",
      messages: [
        {
          role: "system",
          content:
            "Extract calendar info from the note. The note may be Dutch." +
            "Translate weekdays to English." +"Write times only as HH:MM (24-hour time), default to 09:00 if unspecified."+
            "Only include fields that are explicitly stated and in the prescribed format, otherwise leave it empty.\n"
        },
        { role: "user", content },
      ],
      format: {
        type: "object",
        properties: {
          title: { type: "string" },
          weekday: {
            type: "string",
            enum: DAYS,
            description: "English weekday name, (translated) from the note",
          },
          date: {
            type: "string",
            pattern: "^\\d{4}-\\d{2}-\\d{2}$",
            description: "Only a calendar date like 2026-12-04. Never a weekday.",
          },
       time: {
  type: "string",
  pattern: "^\\d{2}:\\d{2}$",
  description: "24-hour time. Default to 09:00 if unspecified."
},
          duration_minutes: {
  type: "integer",
  minimum: 1,
  maximum: 1440,
  description: "Duration in minutes. Use 60 if unspecified."
},
  
        },
        required: ["title"],
      },
      options: { temperature: 0 },
      stream: false,
    }),
  });

  const json = await res.json();
  if (!res.ok || !json.message) throw new Error(json.error ?? "Ollama error");
  return JSON.parse(json.message.content);
}

// 2a. code: clean up the model's output (it's untrusted)
function normalize(info) {
  const out = { ...info };
  if (out.time) out.time = out.time.replace(".", ":").padStart(5, "0");
  if (out.date && !/^\d{4}-\d{2}-\d{2}$/.test(out.date)) delete out.date;
  if (out.weekday && !DAYS.includes(out.weekday)) delete out.weekday;
  return out;
}

// 2b. code: turn weekday/date/time into a real Date
function resolveDate({ weekday, date, time }, now = new Date()) {
  const start = date ? new Date(`${date}T00:00`) : new Date(now);
  if (!date && weekday) {
    start.setDate(start.getDate() + ((DAYS.indexOf(weekday) - start.getDay() + 7) % 7));
  }
  const [h, m] = (time ?? "09:00").split(":").map(Number);
  start.setHours(h, m, 0, 0);
  return start;
}

export async function noteContentToCalItem(content) {
  const info = normalize(await extract(content));
  console.log("extracted:", info);
  const start = resolveDate(info);
  console.log("resolved:", start.toString());
  return { ...info, start };
}