import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const UA={'user-agent':'Mozilla/5.0 (compatible; MansourHealthClinicBot/1.0; +https://mansour-ahmari.github.io/mansour-health-clinic/)'};
fs.mkdirSync('fix',{recursive:true});const E='https://www.ema.europa.eu/en/documents/report/';
const D=(await (await fetch(E+'documents-output-epar_documents_json-report_en.json',{headers:UA})).json()).data;
const H=(await (await fetch(E+'documents-output-non_epar_documents_json-report_en.json',{headers:UA})).json()).data.filter(x=>x.type==='herbal-summary').sort((a,b)=>b.last_updated_date.localeCompare(a.last_updated_date));
fs.writeFileSync('fix/herbal.txt',H.map(x=>[x.name,x.first_published_date.slice(0,10),x.last_updated_date.slice(0,10),x.document_url].join(' | ')).join('\n'));
const want=['Jeraygo','Adzynma','Iqirvo','Anzupgo','Quviviq','Lynavoy','Aerinaze','Exblifep','Winrevair','Nemluvio','Avamys','Alyftrek'];
const L=want.map(w=>D.find(x=>x.type==='overview'&&x.medicine_name.startsWith(w))).filter(Boolean).concat(H.filter(x=>/summary-public/.test(x.document_url)).slice(0,4));
for(const x of L)for(const l of ['en','de']){const u=l==='en'?x.document_url:x.document_url.replace('/en/','/de/').replace(/_en(\.pdf.*)$/,'_de$1');const r=await fetch(u,{headers:UA});const b=Buffer.from(await r.arrayBuffer());console.log(r.status,b.length,u);if(b.subarray(0,4)+''==='%PDF'){fs.writeFileSync('/tmp/a.pdf',b);fs.writeFileSync('fix/'+(x.medicine_name||x.name).replace(/\W+/g,'_').slice(0,30)+'.'+l+'.txt',execFileSync('pdftotext',['-nopgbrk','-enc','UTF-8','/tmp/a.pdf','-']))}await new Promise(r=>setTimeout(r,2500))}
