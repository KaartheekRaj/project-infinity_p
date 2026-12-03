import "server-only";

// Add, replace, or reorder photos here. The files remain in the ignored export folder.
const photoAssets = [
  { id: "garden", file: "1613357166948625.jpg", caption: "A little piece of sunshine", layout: "hero" },
  { id: "portrait", file: "1075158211776236.jpg", caption: "My favourite view", layout: "upper" },
  { id: "saree", file: "2520372508477194.jpg", caption: "A moment I want to keep", layout: "lower" },
] as const;

// RECAP CONTENT: add or replace messages here. Keep atMs between 0 and durationMs.
// The messages are shown in order and stay on screen as the chat story builds.
export const privateRecap = {
  durationMs: 10_000,
  dateRange: "JUL 31 — SEP 27, 2026",
  title: "A thousand little reasons",
  messages: [
    {
      id: "july-care",
      date: "JUL 31",
      sender: "Poojitha",
      side: "her",
      text: "Yappa yesthu problems face madthidhira... I am really feeling so sorry for your",
      atMs: 350,
    },
    {
      id: "august-tease",
      date: "AUG 29",
      sender: "Poojitha",
      side: "her",
      text: "Chanag hudkii amele miss madkobedi ok naa",
      atMs: 1_650,
    },
    {
      id: "september-goodnight-her",
      date: "SEP 24",
      sender: "Poojitha",
      side: "her",
      text: "Workk raa, kani inthaa stress aa... seree i luv u raaa❤️",
      atMs: 3_000,
    },
    {
      id: "september-photo",
      date: "SEP 24",
      sender: "Poojitha",
      side: "her",
      text: "Asthuu lovee aa nan melee... daily belagee nan photo nodii 😂😂",
      atMs: 4_350,
    },
    {
      id: "september-goodnight",
      date: "SEP 25",
      sender: "Kaartheek",
      side: "you",
      text: "Good night love u 2 bangaram ❤️",
      atMs: 5_700,
    },
    {
      id: "september-luvu",
      date: "SEP 26",
      sender: "Poojitha",
      side: "her",
      text: "Luvv uu🫶🏻❤️",
      atMs: 7_200,
    },
    {
      id: "september-forever",
      date: "SEP 27",
      sender: "Poojitha",
      side: "her",
      text: "Nange yavthu luv kadme agilaa... every time it is becoming more and growing stronger ok na 😏",
      atMs: 8_450,
    },
  ],
  photos: photoAssets,
} as const;

export function getRelationshipDays(now = new Date()) {
  const dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const getPart = (type: string) => Number(dateParts.find((part) => part.type === type)?.value);
  const today = Date.UTC(getPart("year"), getPart("month") - 1, getPart("day"));
  const firstConversation = Date.UTC(2026, 6, 21);
  return Math.max(0, Math.floor((today - firstConversation) / 86_400_000));
}

export function getPrivateRecapDateRange(now = new Date()) {
  const currentDate = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(now).toUpperCase();
  return `JUL 21 — ${currentDate}`;
}

export function getPrivateRecapTitle() {
  return `${getRelationshipDays()} days, a thousand little reasons`;
}

export function getPrivatePhotoArchivePath(id: string) {
  const photo = photoAssets.find((asset) => asset.id === id);
  return photo && "file" in photo && typeof photo.file === "string"
    ? `photos/${photo.file}`
    : null;
}
