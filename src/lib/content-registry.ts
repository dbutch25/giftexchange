/**
 * Every editable slot in the CMS. Add a slot here and it appears in /admin/content
 * automatically; read it in a page with getContent().
 */
export type ContentField = {
  key: string;
  label: string;
  type: "text" | "textarea" | "image";
  group: "Home page" | "Exchange pages" | "Emails";
  help?: string;
  default: string;
};

export const CONTENT_FIELDS = [
  { key: "home.eyebrow", label: "Eyebrow", type: "text", group: "Home page", default: "Secret Santa, sorted" },
  { key: "home.heading", label: "Heading", type: "text", group: "Home page", default: "Draw names for your gift exchange" },
  {
    key: "home.subheading",
    label: "Subheading",
    type: "textarea",
    group: "Home page",
    default:
      "Invite your group, set a spending limit, keep couples apart, and let everyone discover who they're buying for — privately.",
  },
  { key: "home.cta", label: "Button label", type: "text", group: "Home page", default: "Start an exchange" },
  { key: "home.heroImage", label: "Hero image", type: "image", group: "Home page", default: "" },
  { key: "home.step1", label: "Step 1", type: "text", group: "Home page", default: "Add everyone and send invites" },
  { key: "home.step2", label: "Step 2", type: "text", group: "Home page", default: "Set rules for who can't draw who" },
  { key: "home.step3", label: "Step 3", type: "text", group: "Home page", default: "Draw names — nobody sees the full list" },

  {
    key: "exchange.revealHint",
    label: "Reveal hint",
    type: "textarea",
    group: "Exchange pages",
    default: "Tap the gift to see who you're buying for. Make sure nobody's looking over your shoulder.",
  },
  {
    key: "exchange.privacyNote",
    label: "Privacy note",
    type: "text",
    group: "Exchange pages",
    default: "Everyone gets a private link. Nobody sees the full list — not even the organizer.",
  },
  {
    key: "exchange.wishlistHint",
    label: "Wishlist hint",
    type: "text",
    group: "Exchange pages",
    default: "Only the person who drew you can see this. Give them a few ideas.",
  },

  {
    key: "email.invite.subject",
    label: "Invite subject",
    type: "text",
    group: "Emails",
    help: "Placeholders: {{name}}, {{exchange}}, {{organizer}}",
    default: "{{organizer}} invited you to {{exchange}}",
  },
  {
    key: "email.invite.body",
    label: "Invite message",
    type: "textarea",
    group: "Emails",
    help: "Placeholders: {{name}}, {{exchange}}, {{organizer}}. The join button is added below.",
    default: "Hi {{name}},\n\nYou're in the {{exchange}} gift exchange! Join to add your wishlist before names are drawn.",
  },
  {
    key: "email.drawn.subject",
    label: "Names drawn subject",
    type: "text",
    group: "Emails",
    help: "Placeholders: {{name}}, {{exchange}}",
    default: "Names are drawn for {{exchange}} 🎁",
  },
  {
    key: "email.drawn.body",
    label: "Names drawn message",
    type: "textarea",
    group: "Emails",
    help: "Placeholders: {{name}}, {{exchange}}. The reveal button is added below.",
    default: "Hi {{name}},\n\nNames have been drawn for {{exchange}}. Open the app to see who you're buying for.",
  },
  {
    key: "email.signIn.subject",
    label: "Sign-in subject",
    type: "text",
    group: "Emails",
    default: "Your sign-in link",
  },
] as const satisfies readonly ContentField[];

export type ContentKey = (typeof CONTENT_FIELDS)[number]["key"];

export const CONTENT_DEFAULTS = Object.fromEntries(
  CONTENT_FIELDS.map((f) => [f.key, f.default]),
) as Record<ContentKey, string>;

export function isContentKey(key: string): key is ContentKey {
  return key in CONTENT_DEFAULTS;
}

/** Replaces {{placeholder}} tokens. Unknown tokens are left as-is. */
export function fillTemplate(template: string, values: Record<string, string>) {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k: string) => values[k] ?? m);
}
