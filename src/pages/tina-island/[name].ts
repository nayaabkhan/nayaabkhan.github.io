// Re-renders an editable region with unsaved edits for Tina's visual editor.
// The only on-demand route on the site; see src/lib/islands.ts.
import type { APIRoute } from "astro";
import { experimental_createIslandRoute } from "@tinacms/astro/experimental";
import { islands } from "../../lib/islands";

export const prerender = false;
export const ALL: APIRoute = experimental_createIslandRoute(islands);
