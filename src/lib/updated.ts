// "Last updated" formatting, shared by the page footer and /llms.txt.
// Dates are shown in India time, where the CV's owner works.
const timeZone = "Asia/Kolkata";

export function formatUpdated(iso: string) {
  const date = new Date(iso);
  return {
    label: date.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone }), // "December 2026"
    isoDate: date.toLocaleDateString("en-CA", { timeZone }), // "2026-12-31"
  };
}
