// Identifiers verified in saved WordPress HTML, not inferred from Google/Meta accounts.
export const ORIGINAL_GOOGLE_TAG_ID = "GT-NNV7NCF";
export const ORIGINAL_META_PIXEL_ID = "354885067614075";

// Awaiting a consent decision. Meta additionally needs sensitive-data eligibility review.
export const ORIGINAL_TRACKING_APPROVED = false;

export function canLoadOriginalTracking(
  hostname: string,
  consentApproved: boolean,
  globalPrivacyControl = false,
): boolean {
  return (
    (hostname === "fredericbarbey.com" || hostname === "www.fredericbarbey.com") &&
    consentApproved &&
    !globalPrivacyControl
  );
}

// Exact inline Google initialization from google_gtagjs-js-after in the original HTML.
// Stored as text, never evaluated before the gate. GT- is a Google tag, not a GTM container.
export const ORIGINAL_GOOGLE_INITIALIZATION = `
window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}
gtag("set","linker",{"domains":["fredericbarbey.com"]});
gtag("js", new Date());
gtag("set", "developer_id.dZTNiMT", true);
gtag("config", "GT-NNV7NCF");
`;

// Original PixelYourSite behavior, retained as an inventory, not executable collection.
// Do not restore automatic matching, external identifiers, or the obsolete WP CAPI endpoint.
export const ORIGINAL_META_CONFIGURATION = {
  pixelIds: [ORIGINAL_META_PIXEL_ID],
  plugin: "PixelYourSite Free 11.2.0.4",
  events: ["PageView", "Form", "Download", "Comment", "PageScroll", "TimeOnPage"],
  scrollPercent: 30,
  timeOnPageSeconds: 30,
  advancedMatchingEnabled: true,
  serverApiEnabled: true,
} as const;
