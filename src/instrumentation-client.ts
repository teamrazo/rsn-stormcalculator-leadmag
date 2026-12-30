import { initBotId } from "botid/client/core";

// Vercel BotID: invisible bot check on public form posts. The server checks it in src/lib/lead-guard.ts.
initBotId({
  protect: [
    { path: "/api/submit", method: "POST" },
    { path: "/api/support-ticket", method: "POST" },
    { path: "/api/feature-recommendation", method: "POST" },
  ],
});
