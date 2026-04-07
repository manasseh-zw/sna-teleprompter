import { serve } from "bun";
import index from "./index.html";

const promptsCsv = Bun.file(new URL("../data/shona-prompts.csv", import.meta.url));
const promptsMarkdown = Bun.file(new URL("../data/shona-prompts.md", import.meta.url));

const server = serve({
  routes: {
    "/data/shona-prompts.csv": () =>
      new Response(promptsCsv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }),
    "/data/shona-prompts.md": () =>
      new Response(promptsMarkdown, {
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }),
    "/*": index,
  },
  development: process.env.NODE_ENV !== "production" && {
    hmr: true,
    console: true,
  },
});

console.log(`Server running at ${server.url}`);
