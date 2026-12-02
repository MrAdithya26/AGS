=== AGS Site Kit ===
Version: 1.0.0 · Requires: WordPress 6.4+, PHP 8.0+, AGS Core 1.0+ · License: GPL-2.0-or-later

Builds the whole agsservices.in website on top of AGS Core:
* Tools → AGS Site Setup: one button creates 19 pages, 2 menus, 25 online-service departments (~80 services), home page and WordPress settings. Safe to run again.
* Settings → AGS Site Kit: business details used everywhere (footer, contact, policies, Google schema).
* Google sign-in (OAuth 2.0 + PKCE, OpenID Connect) and login / sign-up with email. Keys only in wp-config.php.
* Legal pages for India: Privacy (DPDP Act 2023 + Rules 2025), Terms, Refund & Cancellation, Disclaimer, Copyright & Trademark, Cookies, Partner Terms, Grievance (E-Commerce Rules 2020 timelines).
* SEO: LocalBusiness + Service catalogue + FAQ schema, en-IN, noindex on private pages, fallback meta when no SEO plugin.
* Security: no XML-RPC, no user/author leaks, security headers, generic login errors, customers kept out of wp-admin, admins cannot use Google login (keep password + 2FA).
* "Provider" shown as "Partner"; disclaimer above every AGS Core form.

Shortcodes: [ags_departments] [ags_account] [ags_google_login] [ags_disclaimer] [ags_info key="phone"]
Theme shortcode (AGS Theme): [ags_board]

== Changelog ==
1.0.0 (2 Dec 2026) – first release.
