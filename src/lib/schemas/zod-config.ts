import { z } from "zod";

// Zod would otherwise try eval to speed up parsing, which the Content Security Policy blocks.
// Imported before any schema is made.
z.config({ jitless: true });
