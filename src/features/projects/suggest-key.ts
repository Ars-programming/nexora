/** A key for a new project: "Design system" gives "DS", and "Mobile" gives "MOB". */
export function suggestKey(name: string, taken: string[]): string {
  const words = name
    .normalize("NFD")
    .replace(/[^a-zA-Z ]/g, "")
    .toUpperCase()
    .split(/ +/)
    .filter(Boolean);
  if (words.length === 0) return "";

  const joined = words.join("");
  const initials = words.map((word) => word[0]).join("");
  const candidates = [
    words.length > 1 ? initials.slice(0, 5) : "",
    joined.slice(0, 3),
    joined.slice(0, 4),
    joined.slice(0, 5),
    // Something is always left, unless 26 projects are all called the same.
    ...Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ", (letter) => joined.slice(0, 3) + letter),
  ];
  return candidates.find((key) => key.length >= 2 && !taken.includes(key)) ?? "";
}
