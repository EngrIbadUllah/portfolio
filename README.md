# Ibad Ullah

[Portfolio](https://www.ibadullah.tech/) · [Studio](https://www.ibadullah.tech/admin)

The public portfolio and Studio use the same Node.js API on Vercel. A signed-in owner can edit the profile, navigation, projects, photos, CV, career history, skills and contact settings. Saving publishes a revision. The eight previous revisions stay in Studio for recovery. Uploaded files have private URLs and are only accessible without a session while they appear in a visible section.

## Contact

The contact form writes the name, reply address and message to the private inbox before the browser sends the notification using FormSubmit’s AJAX endpoint. In **Messages → Email notifications**, choose **Request activation** and follow the FormSubmit link sent to Gmail to activate delivery. Studio records the result reported by the browser and offers a retry for failures. Acceptance does not prove delivery to the mailbox. The recipient is fixed in the contact form integration. Messages are separate from public content, with a 500-message capacity. Delete old messages in Studio when needed. FormSubmit retains a separate copy for 30 days as explained in its [documentation](https://formsubmit.co/documentation).

## Deployment

Run Node.js 24 and npm. Use `npm ci`, `npm run build` and `npm test` in that order. Vite builds the client and Studio. The build script moves the HTML template into the function bundle for rendering with only published data. Vercel routes the site through `api/service.mjs`. A static file host alone cannot run Studio.

The production project uses a private Vercel Blob store. Three JSON documents store the portfolio with media references and version history, the owner verifier with expiring sessions, and the inbox. Conditional writes prevent concurrent requests from silently replacing edits. The server requires provisioned records. There is no public setup or recovery route. Keep private storage credentials limited to trusted environments. Avoid committing environment files, credentials or database exports.

The automated tests use isolated data and simulated delivery reports. They cover sign-in, password changes, revision conflicts, hidden content, uploads, inbox persistence and delivery retries.

See [third-party notices](public/THIRD-PARTY.txt).

## Project case studies

In **Studio → Projects**, open a project. The **Project** tab controls the card, overview, technology list, screenshots, image descriptions and links. Use the **Case study** tab to add a headline, challenge, solution, results and optional screenshot caption. Select **Preview case study** to check the draft before publishing.

**Show case study** controls the extended story. With this off, you can save a partial draft and visitors will still see the project overview. Publish by filling in the four required fields, enabling the switch and saving changes. Hiding the entire project also hides its case study. Version history includes these changes.

Visitors can share a study using **Copy link**, for example [Raahiq](https://www.ibadullah.tech/#projects/raahiq). These links use stable project IDs, so reordering or renaming a project keeps the link working.
