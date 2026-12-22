# Binyui Mobile Health Outreach Website

## Goal
Create a trustworthy, mobile-friendly NGO website that helps visitors donate, volunteer, and offer medical supplies, using the supplied requirements, design system, logo, reference PDF and five real outreach photographs.

## Visual direction
- Follow the S-VCG reference's airy editorial spacing, strong headings, photographic sections and structured information—not its government, political or education content.
- Apply the supplied white, ice-blue, royal-blue and navy palette. Reserve orange for donation actions and the featured donation badge.
- Use Plus Jakarta Sans headings, Inter body text, rounded cards, subtle shadows and a navy footer.
- Keep the logo visible in the header and footer; never use the animated logo video.
- Use the five supplied photos across the requested photographic positions, reusing selected images with appropriate crops rather than generating fictional outreach scenes.
- Use the landscape blood-pressure check photograph for the main introduction, the group photograph for the partnership/about section, and the other care photographs for programs, volunteering and gallery strips. Preserve people and meaningful event details when cropping. Do not describe the photographs as documenting emergency response or training when that is not shown.

## Pages and content
### Home
- Main headline: “Where hospitals are far, we go to the people.”
- Donation and volunteer actions, free-care introduction, and real outreach photography.
- Four metrics: 2,000+ people reached, 3 core programs, Cross River base, and 10,000 next-lives target.
- About snapshot and the supplied vision quote.
- Carefully scoped YALI Network Cross River State Hub — Beyond the Pitch 2026 partnership statement; no broader endorsement claims.
- Three numbered program cards: free medical aid, emergency response, training and community sensitization.
- Four or five concise FAQs based on the supplied facts.
- Closing “Together, we can reach the next 10,000 lives” donation/volunteer banner.

### About Us
- Mission, vision and core values grounded in the supplied brief.
- Use factual organization overview copy; do not invent founders, dates or a detailed founding story.
- Prepare clearly identified team content slots without fabricated names or headshots. Hold public individual profiles until names, roles, bios and photos are supplied.
- Show the supplied SCUML RN with no claim of independent verification.
- Use the user-confirmed record: No. 12 Mary Slessor, Calabar | RC: CAC/BNY/MHO/2024/1189. Present it as supplied registration information, not independently verified certification.

### Donate
- Four impact outcomes and the exact tiers:
  - ₦5,000: basic medication for one person.
  - ₦20,000: full emergency first aid kit.
  - ₦50,000: treatment for ten less privileged patients; featured blue card and orange “Most Impactful” badge.
  - ₦100,000+: community sensitization program.
- Paystack and international Card/PayPal options disabled and visibly marked “Coming Soon.” No live checkout or payment credentials in this scope.
- Active WhatsApp enquiry for bank-transfer instructions and partnerships; never invent bank details or claim a donation was received.
- Medical supplies, equipment and ambulance-support enquiries, plus a volunteer cross-link.

### Volunteer
- Supplied volunteer headline, role groups and benefits; students, NYSC members and professionals welcome.
- Three joining steps: WhatsApp contact, team follow-up, next outreach.
- Form with name, location, skill/role and phone/email contact details.
- Prefilled WhatsApp alternative that shares form details only when the visitor chooses it.
- Donate cross-link.

### Contact
- Email and both WhatsApp numbers from the brief, location card for No. 12 Mary Slessor, Calabar, and enquiry form.
- No invented social profiles, street addresses or response-time promises.

## Navigation
Sticky header: Home, About Us, Programs, Volunteer, Contact and Donate Now. Programs links to the home program section. Footer Explore, Get Involved and Contact links all lead to real pages or sections, including impact and donation supplies. Use the requested 2026 copyright line.

## Forms and delivery
- After creating the web app, enable Lovable Cloud to save contact and volunteer submissions securely.
- Validate submissions on the server and prevent public reading, editing or deletion of other visitors' submissions.
- Keep WhatsApp and email contact links as additional contact methods, not simulated form delivery.
- The brief names binyuimobilehealthoutreach@gmail.com as the enquiry destination. Check the available email setup before wiring delivery to that exact inbox. Exact-inbox delivery may require a paid plan and verified sending domain; do not claim it works until tested.
- If exact-inbox delivery is unavailable, retain the saved submissions and report the outstanding email setup clearly. Use owner notification only if it matches the permitted recipient rules; explain its actual destination before implementation.
- Provide clear pending, success and failure messages; preserve entered information after failures. Do not ask for medical history or add unrequested uploads.

## Build order
1. Create the web app and establish shared styling, header and footer.
2. Optimize the supplied logo and photographs for fast loading and store app media as Lovable asset pointers.
3. Build Home and its reusable program, metric, FAQ and action sections.
4. Build About, Donate, Volunteer and Contact with working cross-page links.
5. Enable Lovable Cloud and implement the two forms, permitted notifications and WhatsApp alternatives.
6. Check phone and desktop layouts, navigation, images, donation states and actual form submission/storage/delivery.
7. Resolve publication content dependencies and prepare the site for publishing without unwanted builder branding, subject to available project settings.

## Technical details
- Use the project's supported TanStack Start web-app scaffold, React, TypeScript and Tailwind styling.
- Keep shared presentation outside route files; keep server handlers and tests outside the route directory.
- Add only contact_submissions and volunteer_submissions tables with fields needed by the forms and creation timestamps. No accounts, admin portal, payment integration or unrelated schema.
- Server-side validation and private-read access policies protect submissions.
- Keep organization details and donation tiers centrally defined so pages remain consistent.
- Add small tests for form validation and prefilled WhatsApp message generation, including the exact supplied contact destinations. Exercise disabled payment behavior in the running site.
- Optimize images, size them explicitly and load noncritical photographs lazily for slower mobile connections.

## Acceptance checks
- All five pages are usable on phone and desktop with no horizontal overflow.
- Every navigation, donation, volunteer and supplies link has a valid destination.
- Online payment controls cannot start a checkout and clearly say “Coming Soon.”
- Forms save real submissions, errors are visible, and notifications are reported only after successful delivery proof.
- No fictional outreach photographs, leadership identities, bank details, registration details or endorsements.
- Latest build checks and relevant tests pass; clean up only test submissions created for verification.

## Remaining content dependencies
- Official address and registration are settled by the user: No. 12 Mary Slessor, Calabar | RC: CAC/BNY/MHO/2024/1189. Use them consistently on About, Contact and the footer.
- Supply actual founding story and leadership profiles before those details appear publicly.
- Confirm public-use permission for identifiable people in the outreach photos before publishing.
- Supply social links only if they should appear; otherwise omit them.
- Exact email delivery remains subject to available email setup and end-to-end verification.
