/* ==========================================================================
   Life Source Church Kenya — contact details
   --------------------------------------------------------------------------
   Fill in the details below and they appear everywhere on the site
   (footer, Contact page, calendar invites). Anything left as "" is simply
   hidden, so the site never shows empty or broken contact info.
   ========================================================================== */

window.SITE_CONFIG = {
  // Phone number shown on the site, e.g. "+254 700 000 000"
  phone: "",

  // WhatsApp number — digits only, with country code, no "+" or spaces.
  // e.g. "254700000000". Powers the "Chat on WhatsApp" button and the
  // contact form's WhatsApp option.
  whatsapp: "",

  // Official church email address. Shown on the Contact page and in the footer, and
  // powers the contact form's "Send via email" button.
  email: "info@lifesourcechurch254.co.ke",

  // Where the church meets, e.g. "Building name, Street, Town"
  address: "",

  // Google Maps embed — shows the live map on the Contact page.
  // (Google Maps → Share → "Embed a map" → copy ONLY the address inside src="...".)
  mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d949.1914979356951!2d36.89475240000001!3d-1.2011826!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f3f0012ef6477%3A0xce5cc925b1895549!2sLife%20Source%20Church%20254!5e1!3m2!1sen!2ske!4v1791989653944!5m2!1sen!2ske",

  // "Get directions" link (Google Maps → Share → Copy link). On its own this is
  // enough to show directions buttons across the site, even with no street address.
  mapLinkUrl: "https://maps.app.goo.gl/yNCQbgzpQi62jcaV8",

  // Google Meet link for the online meetings (Tuesday Prayers and Thursday Bible Study).
  // It must be the FULL link, starting with https:// — if the Join buttons disappear, check this first.
  // It powers the "Join on Google Meet" buttons and is the location in calendar invites.
  // NOTE: the same link is also written into the .html pages (events, index, contact) as a fallback for
  // visitors whose browser doesn't run JavaScript. If you change it, update those too (search for the old link).
  meetUrl: "https://meet.google.com/vti-ypyp-hys",

  // The sermon on this year's theme, "2027, The Year of Elevation" by Rev. Millicent Kaunda: paste its
  // YouTube link (https://...) to show a "Watch the sermon" button in the theme section of the home page.
  // Leave "" to hide the button.
  sermonUrl: "",

  // Social media — paste full page URLs (https://...). Leave "" to hide.
  social: {
    facebook: "",
    instagram: "",
    youtube: "",
    tiktok: "",
    x: ""
  }
};
