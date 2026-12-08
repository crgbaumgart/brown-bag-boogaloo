// GoFundMe settings for Brown Bag Boogaloo.
// Everything here is public info: no API keys or secrets, so it's safe to commit.

export const gofundme = {
  // Short share link (what goes in texts, posts, and QR codes)
  shareUrl: "https://gofund.me/18c829f87",

  // Full campaign page
  campaignUrl: "https://www.gofundme.com/f/brown-bag-boogaloo-denton-tx",

  // Official GoFundMe widget. Shows the live amount raised and a Donate button.
  // To confirm this URL: campaign page → Share → Embed → copy the src="..." from the code.
  // Sizes: /widget/large, /widget/medium, /widget/small
  widgetUrl: "https://www.gofundme.com/f/brown-bag-boogaloo-denton-tx/widget/large",

  goal: 500,

  // Your own progress bar: update these by hand, then push.
  // (Consumer GoFundMe has no public API; see the README.)
  raised: 0,
  donors: 0,
  lastUpdated: "2026-12-07",

  // Optional: cost of one full bag, from the supply spreadsheet.
  // Set this and the site shows "≈ N bags funded". Leave it null to hide that line.
  costPerBag: null as number | null,
};
