import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

export const ROOT_DIR = path.resolve(here, "..");
export const UPLOAD_DIR = path.join(ROOT_DIR, "uploads");

fs.mkdirSync(UPLOAD_DIR, { recursive: true });
