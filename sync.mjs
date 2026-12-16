// Each folder must run independently after Aurral extracts it.
import { copyFile } from "node:fs/promises";
await copyFile("tidarr-tracks/client.mjs", "tidarr-albums/client.mjs");
