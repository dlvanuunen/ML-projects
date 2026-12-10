import { noteContentToCalItem } from "./note-to-calendar.js";

const testContent = [
  // complete: title + weekday + time + duration
  "Tandarts vrijdag 15.00 voor een uur",
  "Team meeting maandag 10:30, 45 minuten",

  // complete: title + explicit date + time
  "Verjaardag Opa 2026-12-20 18:00",
  "Sollicitatiegesprek 15 december 14.00",

  // weekday + time, no duration
    "Yoga woensdag 19:30",

  // weekday only (no time)
  "Boodschappen doen zaterdag",
  "Auto APK dinsdag",

  // date only (no time)
  "Kerstdiner 2026-12-25",
  "Belastingaangifte 31 maart",
];

for (const content of testContent) {
  console.log("\n-----------------------------");
  console.log("input:", JSON.stringify(content));

  try {
    const result = await noteContentToCalItem(content);
    console.log("result:", result);
  } catch (err) {
    console.log("ERROR:", err.message);
  }
}