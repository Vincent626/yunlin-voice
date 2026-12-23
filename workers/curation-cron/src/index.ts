import { runCurationFetch, type CurationDb } from "../../../src/lib/curation-rss";

interface Env {
  DB: CurationDb;
}

const worker = {
  async scheduled(_controller: unknown, env: Env): Promise<void> {
    if (!env.DB) return;
    await runCurationFetch(env.DB, 10);
  },

  async fetch(): Promise<Response> {
    return new Response("Yunlin Voice Curation Cron Worker OK", {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  },
};

export default worker;
