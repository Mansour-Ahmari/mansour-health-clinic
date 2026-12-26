import {execSync} from 'node:child_process';import fs from 'node:fs';
const UA={'user-agent':'Mozilla/5.0 (compatible; MansourHealthClinicBot/1.0; +https://mansour-ahmari.github.io/mansour-health-clinic/)'};
const zz=ms=>new Promise(r=>setTimeout(r,ms));
async function get(u){for(let i=0;i<4;i++){const r=await fetch(u,{headers:UA});if(r.status!==429)return r;console.log('429',u.slice(-60));await zz(15000*(i+1))}return {status:429,ok:false}}
const E='https://www.ema.europa.eu/en/documents/report/';
const p=await (await get('https://www.ema.europa.eu/en/about-us/about-website/download-website-data-json-data-format')).text();console.log([...new Set(p.match(/[^"' ]+report_en\.json/g)||[])].join('\n'));
const M=(await (await get(E+'medicines-output-medicines_json-report_en.json')).json()).data;console.log('KEYS',Object.keys(M[0]));
const cat=a=>{if(/^(N02|M01A|M02|M04)/.test(a))return'schmerz';if(/^(A02|A03|A04|A05|A06|A07|A09)/.test(a))return'magen';if(/^(R06|R01|V01)/.test(a))return'allergie';if(/^(C|B01)/.test(a))return'herz';if(/^R0[2357]/.test(a))return'atemwege';if(/^J01/.test(a))return'antibiotika';if(/^A10/.test(a))return'diabetes';if(/^(A11|A12|B03)/.test(a))return'vitamine';if(/^D/.test(a))return'haut';if(/^N05[BC]/.test(a))return'schlaf'};
const d=s=>(s||'').split('/').reverse().join('-');
const H=M.filter(m=>m.category==='Human'&&m.medicine_status==='Authorised'&&cat(m.atc_code_human||''));
const dk=Object.keys(M[0]).filter(k=>/date/.test(k));console.log(dk);
const nd=m=>d(m.european_commission_decision_date||'');const ad=m=>d(m.marketing_authorisation_date||m.first_published_date);
console.log('in scope',H.length);
const R=H.filter(m=>ad(m)>='2024-07-01'&&m.generic==='No'&&m.biosimilar==='No').sort((a,b)=>ad(b).localeCompare(ad(a)));
console.log('recent',R.length);for(const m of R)console.log(cat(m.atc_code_human),'|',m.name_of_medicine,'|',m.active_substance,'|',m.atc_code_human,'|',ad(m),'|',d(m.last_updated_date),'|rev',m.revision_number,'|',m.medicine_url);
const D=(await (await get(E+'documents-output-epar_documents_json-report_en.json')).json()).data;const ty={};for(const x of D)ty[x.type]=(ty[x.type]||0)+1;console.log(ty);
const o=D.filter(x=>x.type==='overview'&&R.some(m=>m.name_of_medicine===x.medicine_name));console.log('overviews',o.length,JSON.stringify(o[0]));
execSync('sudo apt-get install -y -qq poppler-utils >/dev/null 2>&1');
let n=0;for(const x of o.slice(0,3))for(const l of ['en','de']){const u=l==='en'?x.document_url:x.document_url.replace('/en/','/de/').replace(/_en\.pdf/,'_de.pdf');const r=await get(u);console.log('\n###PDF',l,r.status,u);if(r.ok){fs.writeFileSync('/tmp/a.pdf',Buffer.from(await r.arrayBuffer()));const t=execSync('pdftotext -layout -nopgbrk /tmp/a.pdf - | head -170').toString();console.log(n++<3?t:t.slice(0,1500))}await zz(3000)}
