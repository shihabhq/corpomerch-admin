/**
 * Names for the codes the website saves with an inquiry.
 *
 * The first five lists are a copy of `src/data/brief.ts` in corpomerch-client,
 * and the channels come from its `src/lib/attribution.ts`. Add a code in both
 * places. A code missing here is shown as it was saved.
 */

export const USE_CASES: Record<string, string> = {
  "welcome-kits": "Employee welcome kits",
  "corporate-gifts": "Corporate gifts",
  "event-kits": "Event or conference kits",
  "campaign-materials": "Campaign materials",
  "id-cards": "ID cards and office use",
  other: "Something else",
};

export const QUANTITY_BANDS: Record<string, string> = {
  "under-50": "Under 50",
  "50-99": "50 to 99",
  "100-499": "100 to 499",
  "500-999": "500 to 999",
  "1000-plus": "1,000 or more",
  "not-sure": "Not sure yet",
};

export const DELIVERY_SCOPES: Record<string, string> = {
  one: "One location",
  several: "Several locations",
};

export const HEARD_FROM: Record<string, string> = {
  google: "Google",
  "ai-tool": "ChatGPT or another AI tool",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  recommendation: "Someone recommended us",
  repeat: "Ordered before",
  other: "Other",
};

export const CHANNELS: Record<string, string> = {
  google: "Google",
  bing: "Bing",
  chatgpt: "ChatGPT",
  perplexity: "Perplexity",
  gemini: "Gemini",
  copilot: "Copilot",
  claude: "Claude",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  direct: "Direct",
  other: "Other",
};

/** Where on the website the request was started. */
export const SOURCE_LABELS = {
  PRODUCT: "Product page",
  CART: "Quote list",
  CONTACT: "Contact page",
  BRIEF: "Brief",
} as const;

export const labelFor = (
  labels: Record<string, string>,
  code: string | null,
): string | null => (code === null ? null : (labels[code] ?? code));
