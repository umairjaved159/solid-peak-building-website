# Solid Peak Website

A static, multi-page website for Solid Peak Building Maintenance L.L.C. The existing visual design, layout, typography, colours, page structure and supplied project photography have been retained.

## Publish

1. Upload the contents of this folder (not the parent folder) to your static host.
2. Keep `index.html` at the publishing root.
3. Publish the `assets`, `Dubai valley`, and `Hayyan Project Sharjah` folders alongside the HTML pages.
4. Do not upload private company documents or the commercial license PDF to the public website.

## Before going live

- Confirm that the email address, phone number and office address shown on the website are still the company's preferred public contact details.
- Confirm that the listed commercial license details and expiry date are current.
- The enquiry form validates the visitor's details and prepares an email draft in the visitor's email application. It does not send or store enquiries on a server. The visitor must press Send.
- WhatsApp chat uses the configured phone number in `assets/config.js`. Test it from a phone before publishing.
- Add official social profile URLs to `assets/config.js` when the company has confirmed profiles.
- Replace any stock/placeholder hero photography with approved company project photographs when available. Existing project photographs are retained.

## Contact configuration

Edit `assets/config.js` to update the public email, phone and social profile URLs. Keep phone in international format, for example `+971...`, so click-to-call and WhatsApp links work correctly.

## Technical notes

The site is static HTML, CSS and JavaScript and can be hosted on Cloudflare Pages, GitHub Pages or another static host. No build command is required.
