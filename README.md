# Ibad Ullah

[Portfolio](https://www.ibadullah.tech/) · [Studio](https://www.ibadullah.tech/admin)

The public portfolio and Studio use the same Node.js API on Vercel. A signed-in owner can edit the profile, navigation, projects, photos, CV, career history, skills and contact settings. Saving publishes a revision. The eight previous revisions stay in Studio for recovery. Uploaded files have private URLs and are only accessible without a session while they appear in a visible section.

## Contact

The contact form writes the name, reply address and message to the private inbox before the browser sends the notification using FormSubmit’s AJAX endpoint. In **Messages → Email notifications**, choose **Request activation** and follow the FormSubmit link sent to Gmail to activate delivery. Studio records the result reported by the browser and offers a retry for failures. Acceptance does not prove delivery to the mailbox. The recipient is fixed in the contact form integration. Messages are separate from public content, with a 500-message capacity. Delete old messages in Studio when needed. FormSubmit retains a separate copy for 30 days as explained in its [documentation](https://formsubmit.co/documentation).

## Deployment

Run Node.js 24 and npm. Use `npm ci`, `npm run build` and `npm test` in that order. Vite builds the client and Studio. The build script moves the HTML template into the function bundle for rendering with only published data. Vercel routes the site through `api/service.mjs`. A static file host alone cannot run Studio.

The production project uses a private Vercel Blob store. Three core JSON documents store the portfolio with media references and version history, the owner verifier with expiring sessions, and the inbox. Conditional writes prevent concurrent requests from silently replacing edits. The server requires provisioned records. There is no public setup or recovery route. Keep private storage credentials limited to trusted environments. Avoid committing environment files, credentials or database exports.

The automated tests use isolated data and simulated delivery reports. They cover sign-in, password changes, revision conflicts, hidden content, uploads, inbox persistence and delivery retries.

See [third-party notices](public/THIRD-PARTY.txt).

## Project case studies

In **Studio → Projects**, open a project. The **Project** tab controls the card, overview, technology list, screenshots, image descriptions and links. Use the **Case study** tab to add a headline, challenge, solution, results and optional screenshot caption. Select **Preview case study** to check the draft before publishing.

**Show case study** controls the extended story. With this off, you can save a partial draft and visitors will still see the project overview. Publish by filling in the four required fields, enabling the switch and saving changes. Hiding the entire project also hides its case study. Version history includes these changes.

In **Studio → Projects → SEO & sharing**, choose the public address, search title, description, sharing image and contact button label. The preview shows your changes before you save. The website renders the same page on the server and in the browser. Each project has a dedicated URL such as [Raahiq](https://www.ibadullah.tech/projects/raahiq). The original gallery links still open the screenshot viewer.

Turning off search indexing removes a page from the sitemap and asks crawlers to skip it. Anyone with its URL can still open it. Hide the whole project to take its page offline. Old slugs redirect while a matching published version remains in Studio history.

**Layout & navigation** controls the homepage title, description and sharing image. The built-in sharing cards are 1200 × 630 JPEGs with fixed artwork. Upload a new image if you change the branding or project name. Social apps may retain earlier previews in their caches.

## Analytics

**Studio → Analytics** shows 7, 30 or 90 days of UTC totals. Use the tracking switch and save to pause or resume collection. CSV exports contain daily totals. Visits are estimates based on a tab’s first view each UTC day. Page views count homepage and project page loads. Devices are grouped by viewport width. Sources describe the first view in a visit.

The dashboard records counts without IP addresses, raw referring URLs or visitor IDs. The browser stores the day in session storage. Automated browser tests, signed-in Studio visits and browsers signaling Do Not Track or Global Privacy Control are excluded. The first eligible view creates a separate private analytics record. Older totals drop out of reports after 90 days and are pruned on subsequent visits.
