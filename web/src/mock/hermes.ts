/**
 * MOCK DATA — canned responses for the Mock AI Provider (services/ai).
 * Purely local pattern matching, no network calls. Swapped out entirely
 * once HERMES_API_URL / HERMES_API_KEY are configured.
 */
export const hermesSuggestedPrompts = [
  { label: "Analyse CRM", prompt: "Give me a summary of this week's CRM pipeline." },
  { label: "Company Brain", prompt: "What do we have documented about the sales process?" },
  { label: "Business", prompt: "How is MRR trending this month?" },
];

export const hermesCannedResponses: { match: RegExp; response: string }[] = [
  {
    match: /crm|pipeline|lead/i,
    response:
      "In demo mode I can't reach the live CRM yet, but here's what the mock pipeline shows: 8 open leads across New, Contacted, Interested, Appointment and Proposal, with Krüger Bedachungen and Dachdecker Schmidt as the most recent additions. Once Twenty CRM is connected I'll pull this live.",
  },
  {
    match: /brain|knowledge|sop|document/i,
    response:
      "Company Brain (demo) has 8 documented items — including the Sales Process SOP and the Handwerker AI project overview. Once Company Brain is connected to Supabase + pgvector, I'll be able to search and cite the real documents directly.",
  },
  {
    match: /business|mrr|revenue|metric/i,
    response:
      "Demo business snapshot: MRR is €18,400 (+8.2% vs. last period), with 19 active customers. This is mock data — connect a real data source in Settings → Integrations to see live numbers.",
  },
  {
    match: /automation|workflow|n8n/i,
    response:
      "3 of 5 demo automations are active, including \"Missed Call → AI Qualification → CRM Lead\" with a 97% success rate. Connect n8n to let me trigger and monitor real workflows.",
  },
];

export const hermesFallbackResponse =
  "I'm running in demo mode right now — I can talk about the mock CRM, Company Brain, Business and Automations data in this app, but I'm not connected to a real model yet. Add HERMES_API_URL and HERMES_API_KEY once Hermes is deployed to go live.";
