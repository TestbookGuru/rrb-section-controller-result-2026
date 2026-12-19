# RRB Section Controller Result Checker 2026
CEN 03/2026 · Independent CBT shortlist lookup for CBAT · GitHub Pages + Google Sheets.

## Publish on GitHub Pages
1. Create a GitHub repository, e.g. `rrb-section-controller-result-2026`.
2. Upload the extracted contents of this project (including the docs, apps-script, and tools folders).
3. Go to **Settings → Pages → Deploy from a branch → main → /docs**. Save and wait for the Pages URL.
4. Open the HTTPS URL. For a local preview, run `python -m http.server 8000 --directory docs` and open http://localhost:8000. No dependency install is needed for the website.

## Connect Google Sheets
Destination: https://docs.google.com/spreadsheets/d/1AVxe6vhIQTUWwMuHiDteUL70AT7hlDvNMVPPaulDdD0/edit?gid=0#gid=0 (Sheet1).
The supplied deployed Apps Script /exec URL is configured in docs/config.js. The lookup and submission payload are tested with a mocked network request, but live receipt is not yet verified. Ensure the spreadsheet has Restricted general access before publishing; preserve the intended named collaborators.

1. As the spreadsheet owner or explicitly authorized named editor, verify that setup has run and the deployment has been authorized in Extensions → Apps Script.
2. The preconfigured apps-script/Code.gs can be pasted directly into Code.gs if necessary. No Data.gs is needed for the receiver; the browser computes the result and posts the six requested fields including the 14-digit roll number. Run setup and authorize it; this initializes Sheet1 and sets IST.
3. Deploy → New deployment → Web app. Execute as yourself; Who has access: Anyone (if permitted). Keep the spreadsheet itself Restricted. Do not enable public sheet access.
4. The supplied /exec URL is already in docs/config.js. Commit and publish on GitHub Pages.
5. Test with your own details, verify receipt directly in the private Google Sheet. The browser cannot verify a no-cors receipt, so it reports submission sent rather than saved.

The new script uses server-side timestamps, field validation, a script lock, and formula-injection protection. The 14-digit roll number is saved in column F as text. The server validates its format but does not independently check the client-computed result status. Earlier rows are left unchanged; they cannot be retroactively filled from data not collected. The public endpoint has no strong authentication, CAPTCHA or rate limiting. For high traffic, use a protected backend and anti-spam controls. Keep the sheet private and restrict staff access; set a retention/deletion policy and provide a privacy contact. The included notice must remain visible; do not collect contact information covertly.

## Data coverage
931 unique shortlisted rolls in 19 regions: 931 verified directly against the printed counts in 19 distinct regional PDFs, including the newly supplied Mumbai PDF. One duplicated Bhubaneswar PDF was counted only once. Bhopal and Jammu–Srinagar are unavailable until their shortlists are provided. Not found does not mean definitively failed.

The public site uses SHA-256 hashes, not a plain-text roll number list; hashing is not anonymization because rolls may be guessable. Individual scores and final selection are not supplied. Mumbai is now verified against the supplied PDF.

To add or update a region: place all supplied regional PDFs in a local folder, then run `python tools/build_data.py /path/to/all-pdfs` (requires Poppler pdftotext). It verifies region, CEN, printed count and unique roll numbers. Mumbai's hashed reference seed is retained unless a Mumbai PDF is supplied. Commit docs/data.js; if new regions become available, publish the updated frontend dataset. Raw PDFs are not included in this public-ready package.

## Embed in WordPress
After publication, use a Custom HTML block:
```html
<iframe id="rrb-result-checker" src="YOUR_GITHUB_PAGES_URL" title="RRB Section Controller Result Checker" width="100%" height="700" style="display:block;border:0;max-width:100%;" loading="lazy"></iframe>
<script>
const frame = document.getElementById('rrb-result-checker');
window.addEventListener('message', e => {
  if (e.source !== frame.contentWindow || e.origin !== new URL(frame.src).origin) return;
  if (e.data?.type === 'rrb-widget-height' && Number.isFinite(e.data.height)) {
    frame.height = Math.min(1400, Math.max(400, Math.ceil(e.data.height + 12)));
  }
});
</script>
```
If WordPress strips scripts, omit the script and adjust the iframe height manually.
