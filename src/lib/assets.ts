import { existsSync } from "node:fs";
import path from "node:path";

/** URL of a file in /public, or null when the file isn't there. Server only. */
export function publicFile(file: string): string | null {
  if (!existsSync(path.join(process.cwd(), "public", file))) return null;
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/${file}`;
}
