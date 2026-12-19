"""Usage: python tools/build_data.py /path/to/pdf-folder (requires pdftotext)."""
import hashlib, json, pathlib, re, subprocess, sys
root=pathlib.Path(__file__).resolve().parents[1]
boards=['Ahmedabad','Ajmer','Bengaluru','Bhopal','Bhubaneswar','Bilaspur','Chandigarh','Chennai','Gorakhpur','Guwahati','Jammu–Srinagar','Kolkata','Malda','Mumbai','Muzaffarpur','Patna','Prayagraj','Ranchi','Secunderabad','Siliguri','Thiruvananthapuram']
data={}
for pdf in sorted(pathlib.Path(sys.argv[1]).glob('*.pdf')):
    s=subprocess.check_output(['pdftotext','-layout',str(pdf),'-'],text=True)
    matches=[b for b in boards if re.search(r'(?:RRB\s*:\s*|Railway Recruitment Board\s*-\s*)'+re.escape(b)+r'\b',s,re.I)]
    # Bilingual headings may use variant spellings; inspect known regional filename as fallback.
    if not matches:
        matches=[b for b in boards if pdf.name.lower().startswith('rrb_'+b.lower()+'_')]
    if len(matches)!=1: raise ValueError(f'Unrecognized/ambiguous board: {pdf.name}: {matches}')
    b=matches[0]
    if not re.search(r'03/2026',s): raise ValueError(f'Wrong exam: {pdf.name}')
    nums=re.findall(r'(?<!\d)\d{14}(?!\d)',s)
    count=re.search(r'Total Number of candidates shortlisted\s*:\s*(\d+)',s,re.I)
    if not count or len(nums)!=len(set(nums)) or len(nums)!=int(count[1]): raise ValueError(f'Roll count mismatch: {pdf.name}')
    hashes=sorted(hashlib.sha256(n.encode()).hexdigest() for n in nums)
    item={'count':len(nums),'hashes':hashes,'prefixes':sorted(set(n[:2] for n in nums))}
    if b in data and data[b]!=item: raise ValueError(f'Conflicting files for {b}')
    data[b]=item
    print(b,len(nums),'verified')
if 'Mumbai' not in data and (root/'tools'/'mumbai-seed.json').exists():
    data['Mumbai']=json.loads((root/'tools'/'mumbai-seed.json').read_text())
    print('Mumbai',48,'from supplied code; PDF not attached')
if len(set(h for b in data.values() for h in b['hashes'])) != sum(b['count'] for b in data.values()): raise ValueError('Cross-region duplicates')
db={'exam':'RRB Section Controller 2026','cen':'03/2026','boards':{b:data.get(b) for b in boards}}
(root/'docs'/'data.js').write_text('const RESULT_DATA = '+json.dumps(db,ensure_ascii=False,separators=(',',':'))+';\n')
(root/'apps-script'/'Data.gs').write_text('const RESULT_DATA = '+json.dumps(db,ensure_ascii=False,separators=(',',':'))+';\n')
print('Total',sum(b['count'] for b in data.values()),'from',len(data),'boards')
