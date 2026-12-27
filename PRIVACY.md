# Private spaces rollout

The app uses the default Firestore database only. Do not apply these rules to other databases. No production settings or records have been changed.

- Run npm run test:privacy with Java and Firebase CLI available. Run node --test tree.test.mjs and npm run build.
- Compare existing production rules and other apps using the same project before replacing any rules. Test in staging with separate accounts first. Deploying the client alone does not enforce isolation.
- Confirm ownership with the family before migrating legacy residences and familyAssets. Both now require ownerId. Photos use uploaderId, travels use createdBy, incomeExpenses use userId and documents use uploadedByUid. Missing owners are excluded. Check that the creator is the intended owner, particularly for imported history.
- New objects use private/{uid}/{category}/{file}. Reconcile old object locations and metadata under controlled access. Firebase download URLs are bearer links. Review and revoke old tokens where necessary. Never post download URLs publicly.
- Anyone can register an isolated account if the Firebase provider allows it. Registration does not grant family access. Share a tree using the exact member ID copied from Private space. Viewers can read the entire tree including stories and viewer IDs. Revoking access cannot recall previous copies.
- The older automatic travel import and cleanup routes are disabled to prevent importing bundled family data into arbitrary accounts. Review hard-coded names in older pages before opening registration to a wider audience.
- Tree sharing includes every profile thumbnail, birthday, marriage, and timeline story. Only the owner can edit. Portraits are center-cropped to 144px JPEG thumbnails in the tree document. Combined tree writes above 930,000 JSON bytes are blocked. A new spouse link replaces the existing link, so record past marriages as stories if needed.
## Family memory vault

- The Memory vault tab inside Family tree is separate from the personal album. Tagging filters the tree's files and does not change who can view them. Existing tree viewers get access to all vault contents, including originals and any embedded file metadata. Confirm the viewer list before uploading. Only the owner adds, edits and removes files.
- Metadata and small cover images live under trees/{owner}/memories/{id}. Storage uses vault/{owner}/{id}. The client loads the original on demand via getBlob and revokes its temporary browser URL on close. It never writes download links into a profile or story. Revocation cannot recall copies already downloaded.
- Before enabling in production, verify Storage has permission to check Firestore rules via firestore.get on the default database. Test cross-origin reads from the actual application origin with the deployed bucket's CORS settings. Use HTTPS for recording. Check uploads, revoked access, browser playback and PDF viewing in staging.
- Limit is 100 MiB per file. Videos and voice clips are fetched in full before playback. Supported playback formats vary by browser. If a family or account is ever removed, separately handle its memory subcollection and Storage objects. Removing a person from a tree does not delete vault memories.

## Family Legacy

Only the tree owner seals and deletes capsules. All current viewers see envelope titles, people, dates and types. Everyone with tree access at the time of opening can read released messages, including later invitees. Profile links are not individual permissions. Revocation cannot recall copies. Tree and profile deletion do not automatically remove capsules or their parts.

The release is fixed at 00:00 UTC on the selected birthday or wedding anniversary. February 29 becomes February 28 in non-leap years. There is no email delivery or notification service. The UI refreshes every 30 seconds. Firestore rules enforce server time on each body read, including the owner's. This is application access control, not end-to-end encryption. The author can retain the original and privileged database administrators can access data. Review prototype rules before deployment.

Capsules use trees/{owner}/capsules/{id} and a parts subcollection written in one batch. Recordings are limited to 6 MiB, split into up to eight 768 KiB parts. The vault and tree link to the same records without creating unlocked media copies. Test with node --test legacy.test.mjs and npm run test:privacy.

## Family world map
- Each shared place is a dated tree event. The owner chooses which trips, homes and moves to publish. The private-record picker uses owner-scoped queries and copies the displayed title, date range and optional country reference only. Review home titles before sharing, especially if a location includes a street address. Updating or deleting the private source will not change a shared event.
- Only vault media IDs and profile IDs are linked to places. Profiles do not grant permissions. Viewers can see the shared map, route endpoints and linked vault items. A move requires an explicit origin and destination. Routes represent connections, not GPS tracking. Country-level estimates use a representative point from the largest mapped polygon.
- Map data uses Natural Earth via world-atlas, with city coordinates and region codes grouped by country from GeoNames via cities.json (CC BY 4.0, https://www.geonames.org/). npm run dev and npm run build generate the local country files. The app fetches them by country code only. City searches run in the browser.
