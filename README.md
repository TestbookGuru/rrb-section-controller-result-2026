# RRB Section Controller Result Checker 2026
CEN 03/2026 · Independent CBT shortlist lookup for CBAT · GitHub Pages + Google Sheets.

## Publish on GitHub Pages
1. Create a GitHub repository, e.g. `rrb-section-controller-result-2026`.
2. Upload the extracted contents of this project (including the docs, apps-script, and tools folders).
3. Go to **Settings → Pages → Deploy from a branch → main → /docs**. Save and wait for the Pages URL.
4. Open the HTTPS URL. For a local preview, run `python -m http.server 8000 --directory docs` and open http://localhost:8000. No dependency install is needed for the website.

## Connect Google Sheets
The existing deployment URL supplied in your reference code is already in docs/config.js. The checker sends form-encoded POST data with exactly: name, mobile, region, result, timestamp. It does not submit the roll number. There is no checkbox; a visible notice explains the collection before the Check Result button.

**Important:** Verify the existing deployment's backend before public launch. Because your original script may require other fields, the included backend is designed to collect exactly the requested five columns. Use it to replace the existing Apps Script code, or deploy a new web app:
1. Create or open a **private** Google Sheet. Copy the spreadsheet ID between /d/ and /edit in the URL.
2. Open **Extensions → Apps Script**. Paste apps-script/Code.gs into Code.gs. Create a second script file named Data and paste apps-script/Data.gs.
3. Set SHEET_ID in Code.gs. Run the setup function once and authorize it. It creates the Result Checks tab with Name, Mobile Number, RRB, Result Status and Date/Time. If a tab already exists with other headers, choose a new tab name. In the sheet's File → Settings, set the timezone to India Standard Time.
4. **Deploy → Manage deployments → Edit → New version**, or **Deploy → New deployment → Web app**. Execute as yourself, access Anyone if your Workspace policy permits it. Copy the /exec URL.
5. If the URL changed, update docs/config.js and commit.
6. Test using YOUR OWN details and roll number. Confirm the five fields appear in your private sheet, and that the mobile number is preserved as text. Never test with other people's real contact details. The web app uses a standard form POST with no-cors because Apps Script redirects; the browser cannot read its receipt, so it only reports submission sent, not saved. Check the actual sheet before launch.

The new script uses server-side timestamps, field validation, a script lock, and formula-injection protection. Since the roll number is intentionally not sent or stored, the server cannot independently validate the client-computed result status. The public endpoint has no strong authentication, CAPTCHA or rate limiting. For high traffic, use a protected backend and anti-spam controls. Keep the sheet private and restrict staff access; set a retention/deletion policy and provide a privacy contact. The included notice must remain visible; do not collect contact information covertly.

## Data coverage
931 unique shortlisted rolls in 19 regions: 883 verified directly against the printed counts in 18 distinct regional PDFs; 48 Mumbai rolls from the user's supplied reference code (the article also states 48; Mumbai PDF not attached). One duplicated Bhubaneswar PDF was counted only once. Bhopal and Jammu–Srinagar are unavailable until their shortlists are provided. Not found does not mean definitively failed.

The public site uses SHA-256 hashes, not a plain-text roll number list; hashing is not anonymization because rolls may be guessable. Individual scores and final selection are not supplied. Mumbai's source is explicitly recorded in the dataset.

To add or update a region: place all supplied regional PDFs in a local folder, then run `python tools/build_data.py /path/to/all-pdfs` (requires Poppler pdftotext). It verifies region, CEN, printed count and unique roll numbers. Mumbai's hashed reference seed is retained unless a Mumbai PDF is supplied. Commit docs/data.js and replace Apps Script Data.gs, then redeploy. Raw PDFs are not included in this public-ready package.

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
