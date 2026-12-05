const $=s=>document.querySelector(s), box=$('#messages'), input=$('#input');
let lang='both';
function add(t,who='bot'){const d=document.createElement('div');d.className='bubble '+who;d.textContent=t;box.appendChild(d);box.scrollTop=box.scrollHeight;return d}
async function ask(t){if(!t.trim())return;add(t,'user');input.value='';input.style.height='auto';const p=add('उत्तर तैयार हो रहा है… / Preparing your answer…');$('#send').disabled=true;
 try{const r=await fetch('/.netlify/functions/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:t,language:lang})});let x;try{x=await r.json()}catch{throw new Error('Server response was not valid JSON')};if(!r.ok)throw new Error(x.reply||x.error||`HTTP ${r.status}`);p.textContent=x.reply||'उत्तर खाली मिला। कृपया पुनः प्रयास करें।';if(x.mode==='basic')p.textContent+='\n\nℹ️ Basic mode: API key/billing/configuration की जाँच करें।'}catch(e){p.textContent='⚠️ उत्तर प्राप्त नहीं हो सका।\n'+(e.message||'कृपया कुछ देर बाद पुनः प्रयास करें।')+'\n\nयदि यह समस्या जारी रहे तो Netlify Function logs जाँचें।'}finally{$('#send').disabled=false;box.scrollTop=box.scrollHeight}}
$('#form').addEventListener('submit',e=>{e.preventDefault();ask(input.value)});
document.querySelectorAll('[data-en]').forEach(b=>b.addEventListener('click',()=>ask(lang==='hi'?b.dataset.hi:b.dataset.en)));
$('#clear').onclick=()=>{box.innerHTML='';add('नई बातचीत शुरू करें। / Start a new conversation.')};
$('#lang').onclick=()=>{lang=lang==='hi'?'both':'hi';$('#lang').textContent=lang==='hi'?'English':'हिंदी';$('#headline').innerHTML=lang==='hi'?'हर बच्चा सीखे।<br><em>हर शिक्षक आगे बढ़े।</em>':'Every child learns.<br><em>Every teacher leads.</em>';$('#sub').textContent=lang==='hi'?'NIPUN Assessment की तैयारी, कक्षा अभ्यास और शिक्षक सहयोग के लिए आपका डिजिटल साथी।':'Your bilingual companion for NIPUN Assessment preparation, classroom practice and teacher support.'};
input.addEventListener('input',()=>{input.style.height='auto';input.style.height=Math.min(input.scrollHeight,100)+'px'});
// Inbuilt Masauli school database search
(async()=>{const search=$('#schoolSearch'),results=$('#schoolResults');let schools=[];try{const res=await fetch('/schools.json');if(!res.ok)throw Error('Database file unavailable');schools=await res.json();}catch(e){results.innerHTML='<p class="directory-loading">विद्यालय डेटा लोड नहीं हो पाया।</p>';return}
 const counts={ps:schools.filter(s=>s.type==='PS').length,comp:schools.filter(s=>s.type==='Composite').length};
 function render(q=''){let query=q.trim().toLowerCase();let found=schools.filter(s=>!query||s.name.toLowerCase().includes(query)||s.udise.includes(query)||s.type.toLowerCase().includes(query)).slice(0,30);
 if(!found.length){results.innerHTML='<p class="directory-loading">कोई विद्यालय नहीं मिला / No school found.</p>';return}
 results.innerHTML=found.map(s=>`<article class="school-card"><div><b>${escapeHTML(s.name)}</b><small>${escapeHTML(s.type==='PS'?'Primary School (PS)':'Composite School')} · ${escapeHTML(s.area)}</small><small>UDISE: <strong>${escapeHTML(s.udise)}</strong></small></div><button class="school-ask" data-school="${escapeHTML(s.name)}" data-code="${escapeHTML(s.udise)}">AI से पूछें</button></article>`).join('');
 results.querySelectorAll('.school-ask').forEach(btn=>btn.onclick=()=>{const school=btn.dataset.school,code=btn.dataset.code;ask(`विद्यालय ${school} (UDISE ${code}) के बारे में उपलब्ध inbuilt database के आधार पर जानकारी दें।`)});
 }
 function escapeHTML(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
 render();search.addEventListener('input',()=>render(search.value));
})();
