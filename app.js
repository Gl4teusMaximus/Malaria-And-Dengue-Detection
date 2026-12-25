/* Browser-only MalaDengue v6. Inputs and testing log stay in memory until tab refresh. */
'use strict';
const SYMPTOMS=[
 ['fever','Fever now'],['fever_in_last_7_days','Fever in the past 7 days'],['headache','Headache'],['chills','Chills'],['sweating','Sweating'],['fatigue','Fatigue'],['loss_of_appetite','Loss of appetite'],['nausea','Nausea'],['vomiting','Vomiting'],['muscle_pain','Muscle pain'],['joint_pain','Joint pain'],['severe_joint_pain','Severe joint pain'],['joint_swelling','Joint swelling'],['skin_rash','Skin rash'],['pain_behind_eyes','Pain behind the eyes'],['conjunctivitis','Red eyes (conjunctivitis)'],['cough','Cough'],['sore_throat','Sore throat'],['nasal_congestion','Blocked nose'],['runny_nose','Runny nose'],['diarrhoea','Diarrhoea'],['abdominal_pain','Abdominal pain']
];
const WARNINGS=[
 ['persistent_vomiting','Persistent vomiting'],['severe_abdominal_pain','Severe abdominal pain'],['mucosal_bleeding','Bleeding gums / nose'],['severe_bleeding','Severe bleeding'],['breathing_difficulty','Difficulty breathing'],['confusion_or_seizures','Confusion / seizures'],['reduced_urine_output','Reduced urine output'],['jaundice','Yellowing of skin or eyes'],['extreme_weakness','Extreme weakness'],['shock','Shock / collapse']
];
const EXPOSURES=[['malaria_exposure','Malaria risk area'],['dengue_outbreak_exposure','Dengue outbreak'],['chikungunya_exposure','Chikungunya'],['zika_exposure','Zika']];
const main=document.getElementById('main');
const defaults=()=>({age_years:'',pregnant:"",gender:"",unusual_thirst:0,illness_day:'',oral_intake:'',dry_mouth:0,...Object.fromEntries([...SYMPTOMS,...WARNINGS,...EXPOSURES].map(([k])=>[k,0]))});
let answers=defaults();let complete={patient:false,symptoms:false,warnings:false};let logs=[];let screenedAt='';
function h(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function route(){return (location.hash.replace(/^#\/?/,'').split('?')[0]||'home').replace(/[^a-z-]/g,'');}
function go(k){location.hash='#/'+k;if(route()===k)render();}
function ic(name,size=22){return `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"><use href="#i-${name}"></use></svg>`;}
function esc(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function navButton(route,label,kind='secondary',left=false){return `<a href="#/${route}" data-go="${route}" class="btn btn-${kind}">${left?ic('arrow-left',18):''} ${label} ${!left?ic('arrow-right',18):''}</a>`;}
function progress(step){const labels=['Patient Info','Symptoms','Warning Signs','Result'];return `<div class="progress" aria-label="Screening progress">${labels.map((label,i)=>`<div class="progress-step ${i+1===step?'active':i+1<step?'done':''}"><div class="progress-circle">${i+1<step?'✓':i+1}</div><span class="progress-label">${label}</span></div>`).join('')}</div>`;}
function heading(step,title,subtitle){return `${progress(step)}<section class="form-heading"><span class="eyebrow">STEP ${step} OF 4</span><h1>${title}</h1><p>${subtitle}</p></section>`;}
function checkboxItem(key,label,icon){return `<label class="check-item"><input type="checkbox" name="${key}" ${answers[key]?'checked':''}><span class="check-glyph">${ic(icon,23)}</span><span>${label}</span></label>`;}
function home(){return `<section class="hero"><div class="hero-copy"><span class="eyebrow">RULE-BASED EXPERT SYSTEM</span><h1>Mosquito-borne<br>illness screening</h1><p>Explore symptoms of malaria, dengue, chikungunya and Zika. Compare them with flu using a fictional patient.</p><div class="hero-buttons">${navButton('patient','Start Screening','primary')}${navButton('help','How to use it','plain')}</div></div>${document.getElementById('hero-art-template').innerHTML}</section>
<section class="feature-grid" aria-label="Main features"><div class="feature">${ic('clipboard',40)}<strong>Symptom Screening</strong><span>Answer questions about your current symptoms.</span></div><div class="feature">${ic('shield',40)}<strong>Risk Assessment</strong><span>Check for warning signs that need immediate care.</span></div><div class="feature">${ic('droplets',40)}<strong>Hydration Advice</strong><span>Receive guidance based on how well you can drink and symptoms.</span></div><div class="feature">${ic('stethoscope',40)}<strong>Medical Advice</strong><span>View testing and follow-up recommendations.</span></div></section>
<section class="how-it-works"><h2>How it works</h2><div class="how-steps"><div><span class="step-count">1</span><div><strong>Enter your details</strong><p>Tell us about symptoms, exposure and warning signs.</p></div></div><span class="how-arrow">→</span><div><span class="step-count">2</span><div><strong>Rule-based analysis</strong><p>The system checks your answers against its rules.</p></div></div><span class="how-arrow">→</span><div><span class="step-count">3</span><div><strong>Review results</strong><p>See possible illnesses, risk flags, hydration and advice.</p></div></div></div></section>
<div class="notice notice-warn">${ic('alert-triangle',25)}<div><strong>Important:</strong> This system provides educational preliminary screening, not a medical diagnosis. Consult a healthcare professional for testing and treatment. Seek emergency care for serious warning signs.</div></div>`;}
function patient(){return `${heading(1,'Patient Information','Use a fictional patient for this classroom exercise. Required fields are marked with *.')}<form id="patient-form" class="step-form"><div class="form-columns">
<section class="form-panel"><h2>${ic('user')} Basic information</h2>
<label class="field"><span>Age in years <span class="req">*</span></span><input type="number" name="age_years" min="0" max="120" required placeholder="e.g. 25" value="${answers.age_years??''}"></label>
<label class="field"><span>Day of illness <span class="req">*</span></span><input type="number" name="illness_day" min="1" max="30" required placeholder="e.g. 4" value="${answers.illness_day??''}"><small>Count the first day of symptoms as day 1.</small></label>
<fieldset><legend>Are you pregnant?</legend><div class="choice-row">${[['1','Yes'],['0','No'],['','Prefer not to say']].map(([v,l])=>`<label><input type="radio" name="pregnant" value="${v}" ${String(answers.pregnant)===v?'checked':''}> ${l}</label>`).join('')}</div></fieldset>
<label class="field"><span>Gender <small>(optional)</small></span><select name="gender"><option value="">Prefer not to say</option>${['Female','Male','Other'].map(g=>`<option ${answers.gender===g?'selected':''}>${g}</option>`).join('')}</select></label></section>
<section class="form-panel"><h2>${ic('map-pin')} Recent travel &amp; environment</h2>
<p class="panel-help">Have any of these happened recently? Choose all that apply or skip this question.</p>
${travel.map(([k,l,g])=>checkboxItem(k,l,g)).join('')}
<details ${EXPOSURES.some(([k])=>answers[k])?'open':''}><summary>Do you know which illness was reported?</summary>
<p>Only select an illness if you know you stayed in a risk area for it. Leave this blank if you're unsure.</p>
${EXPOSURES.map(([k,l])=>checkboxItem(k,l,'map-pin')).join('')}</details>
</section></div>${buttons('home','Home','Symptoms')}</form>`;}
const travel=[['rural','Visited a forest or rural area','tree'],['abroad','Travelled abroad','plane'],['outbreak','Stayed in an area with a reported outbreak','map-pin'],['bites','Had frequent mosquito bites','rash'],['exposure_none','None of these','check'],['exposure_unsure','Not sure','info']];
const travelKeys=[...travel,...EXPOSURES].map(a=>a[0]);
const drinkKeys=['dry_mouth','unusual_thirst','reduced_urine_output','hydration_none'];
const warningKeys=[...WARNINGS.map(a=>a[0]).filter(k=>k!=='reduced_urine_output'),'warnings_none'];
function buttons(back,label,next){return `<div class="form-actions">${navButton(back,label,'secondary',true)}<button class="btn btn-primary" type="submit">${next} ${ic('arrow-right',19)}</button></div>`}
const pics='thermometer calendar brain snowflake droplets battery utensils nausea vomiting muscle joint severe swelling rash eye redeye cough throat nose runny gut abdomen'.split(' ');
const alerts='vomiting abdomen nosebleed droplet lungs brain urine redeye battery alert-octagon'.split(' ');
function symptoms(){
 const panel=(name,icon,idx)=>`<section class="form-panel"><h2>${ic(icon)} ${name}</h2><div class="tiles">${idx.map(i=>checkboxItem(...SYMPTOMS[i],pics[i])).join('')}</div></section>`;
 return `${heading(2,'Symptom Assessment','Select everything you’ve noticed during this illness. Leave a symptom unticked if it doesn’t apply.')}<form id="symptoms-form"><div class="form-columns blocks">
 ${panel('Fever & general symptoms','thermometer',[0,1,2,3,4,5])}
 ${panel('Muscles, joints & skin','activity',[9,10,11,12,13])}
 ${panel('Eyes, nose & throat','eye',[14,15,16,17,18,19])}
 ${panel('Appetite & digestion','utensils',[6,7,8,20,21])}
 </div>${buttons('patient','Patient info','Warning signs')}</form>`;
}
function warnings(){
 const drink=[['Adequate','I can drink as usual.'],['Reduced','I’m drinking less than usual.'],['Unable to keep fluids','I can’t keep drinks down.'],['Not sure','I’m not sure.']];
 return `${heading(3,'Warning Signs & Hydration','Check each list and select “None of these” if nothing applies.')}
 <div id="urgent" role="alert" class="notice notice-danger" ${WARNINGS.some(([k])=>answers[k])||answers.oral_intake==='Unable to keep fluids'?'':'hidden'}>${ic('alert-triangle')}<strong>If this is happening now, seek emergency care. Don’t wait to finish the form.</strong></div>
 <form id="warnings-form"><div class="form-columns">
 <section class="form-panel danger"><h2>${ic('alert-triangle')} Warning signs</h2>
 <p class="panel-help">Do you have any of these symptoms?</p>
 ${WARNINGS.map(([k,l],i)=>k==='reduced_urine_output'?'':checkboxItem(k,l,alerts[i])).join('')}
 ${checkboxItem('warnings_none','None of these','check')}</section>
 <section class="form-panel"><h2>${ic('droplets')} Hydration</h2>
 <fieldset><legend>Can you drink as usual?</legend>${drink.map(([v,l])=>`<label class="radio-option"><input type="radio" required name="oral_intake" value="${v}" ${answers.oral_intake===v?'checked':''}>${l}</label>`).join('')}</fieldset>
 <fieldset><legend>Have you noticed any of these?</legend>
 ${checkboxItem('dry_mouth','Dry mouth','mouth')}${checkboxItem('unusual_thirst','Feeling unusually thirsty','glass')}
 ${checkboxItem('reduced_urine_output','Passing less urine than usual','urine')}${checkboxItem('hydration_none','None of these','check')}</fieldset>
 </section></div>${buttons('symptoms','Symptoms','View results')}</form>`;
}
function resultCard(title,glyph,variant,body){return `<article class="result-card result-${variant}"><div class="result-card-head">${ic(glyph,24)}<h3>${title}</h3></div><div class="result-card-content">${body}</div></article>`;}
function results(){
 const o=MalaRules.evaluate(answers),high=o.risk_level==='High Risk';
 const card=(title,icon,text,color='blue')=>resultCard(title,icon,color,`<p>${h(text)}</p>`);
 return `${heading(4,'Screening Results','These results are based on your answers and cannot confirm a diagnosis.')}
 <div class="notice ${high?'notice-danger':'notice-warn'}">${ic(high?'alert-triangle':'stethoscope',26)}<div><strong>${h(o.clinical_urgency)}</strong><div>${h(o.care_advice)}</div></div></div>
 <div class="result-grid">
 ${resultCard('Possible disease','activity','blue',`<strong class="value-text">${h(o.screening_result)}</strong>`)}
 ${resultCard('Warning signs & risk','alert-triangle',high?'red':'blue',`<strong class="value-text">${h(o.risk_level)}</strong><p>${h(o.risk_reason)}</p>`)}
 ${card('Hydration status','droplets',o.hydration_status)}
 ${card('Hydration advice','glass',o.hydration_advice)}
 ${card('Tests to discuss with a clinician','flask',o.recommended_test,'green')}
 ${card('Medicine advice','file',o.medication_advice,'green')}
 </div>
 <div class="results-actions">${navButton('warnings','Edit answers','secondary',true)}${navButton('explanation','Why this result?')}<button type="button" class="btn btn-primary" id="download-result">${ic("file",19)} Download PDF</button><button class="btn btn-secondary" id="restart">${ic('refresh')} New screening</button></div>
 <p class="micro">The PDF includes your answers and screening result. Keep it private.</p>`;}
function explanation(){const o=MalaRules.evaluate(answers);return `<section class="text-page"><p class="eyebrow">RULES IN THIS CASE</p><h1>Why this result?</h1><p>A match needs at least 3 points and must be within 1.5 points of the highest score. Fever includes the past seven days. The points are classroom examples, not probabilities.</p><div class="summary-row">${Object.entries(o.scores).map(([d,n])=>`<span class="pill">${d} · ${n}</span>`).join('')}</div><p>Warning signs override the scores. Fever with malaria exposure always triggers a malaria testing reminder.</p><div class="trace-summary"><div><strong>${h(o.rule_ids.length)} fired rules</strong><div class="micro">67 possible IF–THEN rules in the knowledge base</div></div>${navButton('results','← Back to results')}</div><div class="summary-row"><span class="pill">${h(o.screening_result)}</span><span class="pill">${h(o.risk_level)}</span><span class="pill">${h(o.hydration_status)}</span></div><div class="trace-grid">${o.rule_ids.map(id=>`<article class="rule-card"><span class="group">${h(MalaRules.catalog[id]?.[0]||'Rule')}</span><div><strong>${h(id)}</strong></div><p>${h(MalaRules.catalog[id]?.[1]||'Rule activated')}</p><b>→ ${h(o.effects[id]||MalaRules.catalog[id][2])}</b></article>`).join('')}</div><div class="notice">Several illnesses can share the same symptoms. The rules cannot confirm a diagnosis.</div><div class="result-actions">${navButton('results','← Screening results')} ${navButton('home','Back to Home','btn-ghost')}</div></section>`;}
function about(){return `<section class="text-page"><p class="eyebrow">ABOUT THE KNOWLEDGE BASE</p><h1>About MalaDengue v6</h1><p>We built MalaDengue to explore how a rule-based system handles symptoms shared by several illnesses.</p><div class="metric-grid"><article class="metric-card"><h2>4</h2><p>Mosquito-borne diseases: malaria, dengue, chikungunya, Zika</p></article><article class="metric-card"><h2>1</h2><p>Comparison illness (influenza)</p></article><article class="metric-card"><h2>67</h2><p>Proposed IF–THEN rules covering inputs, risk, hydration and advice</p></article></div><div class="divider"></div><h2>How are answers used?</h2><p>The rules use only the answers entered here. The PDF is generated on this device.</p><h2>What does a result mean?</h2><p>It identifies possible symptom patterns and warning-sign triggers. It is not a medical diagnosis, medically validated decision tool, or measured clinical probability. Some cases produce multiple possibilities or inconclusive outputs due to overlapping symptoms.</p><h2>Clinical guidance used to inform educational recommendations</h2><ul><li><a class="inline" href="https://www.cdc.gov/dengue/hcp/clinical-care/" target="_blank" rel="noopener">CDC dengue clinical care</a></li><li><a class="inline" href="https://www.cdc.gov/malaria/hcp/clinical-guidance/evaluation-and-diagnosis.html" target="_blank" rel="noopener">CDC malaria evaluation and diagnosis</a></li><li><a class="inline" href="https://www.cdc.gov/chikungunya/hcp/clinical-signs/" target="_blank" rel="noopener">CDC chikungunya clinical signs</a></li><li><a class="inline" href="https://www.cdc.gov/zika/hcp/clinical-signs/" target="_blank" rel="noopener">CDC Zika clinical signs</a></li></ul><div class="actions">${navButton('home','Home')} ${navButton('patient','Start assessment →','')}</div></section>`;}
function help(){return `<section class="text-page"><p class="eyebrow">HELP & DEMONSTRATION</p><h1>How to use the website</h1><div class="steps-grid"><article class="feature-card"><div class="feature-index">1</div><strong>Enter basic details</strong><p>Age, illness day and possible exposure to mosquito-borne illness.</p></article><article class="feature-card"><div class="feature-index">2</div><strong>Choose symptoms</strong><p>Check the symptoms, then complete the warning-sign and hydration page.</p></article><article class="feature-card"><div class="feature-index">3</div><strong>Review & record</strong><p>Select Download PDF on the results page. Keep the PDF private.</p></article></div><div class="notice"><strong>Data privacy:</strong> Normal screenings stay in your tab. Only explicitly authorised tests in the team version go to the project sheet. </div><div class="notice warn"><strong>Safety:</strong> Do not enter identifiable patient details or rely on these rules for medical decisions. A person with serious symptoms needs urgent clinical care.</div><div class="actions" style="margin-top:25px">${navButton('home','Home')} ${navButton('patient','Start assessment →','')}</div></section>`;}
const edition='PUBLIC';
 function resetForm(){answers=defaults();complete={patient:false,symptoms:false,warnings:false};screenedAt='';}
 function screeningPDF(x,o,when){
 const widths=[[278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584], [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584]];
 const clean=v=>String(v??'').replace(/[–—]/g,'-').replace(/[’‘]/g,"'").replace(/[^ -~]/g,' ').replace(/ +/g,' ').trim();
 const measure=(s,size,b)=>Array.from(s).reduce((n,c)=>n+widths[b][c.charCodeAt(0)-32],0)*size/1000;
 const ink='0.05 0.19 0.25',teal='0.01 0.41 0.40',muted='0.25 0.36 0.41',pale='0.91 0.97 0.96';
 const pages=[];let y;
 function draw(s){pages[pages.length-1]+=s+'\n'}
 function rect(x,t,w,h,c){draw(c+' rg '+[x,842-t-h,w,h].join(' ')+' re f')}
 function text(s,x,t,size,b=0,c=ink){
  const safe=clean(s).replace(/[()\\]/g,k=>'\\'+k);
  draw('BT '+c+' rg /F'+b+' '+size+' Tf '+x+' '+(842-t)+' Td ('+safe+') Tj ET');
 }
 function wrap(s,w,size,b=0){
  const lines=[];let line='';
  for(const word of clean(s).split(' ')){
   const next=line?line+' '+word:word;
   if(line&&measure(next,size,b)>w){lines.push(line);line=word;}else line=next;
  }
  return [...lines,line];
 }
 function page(){
  pages.push('');
  rect(0,0,595,6,teal);
  rect(40,32,32,32,teal);
  draw('1 1 1 RG 1.9 w 1 J 1 j 44 794 m 50 794 l 54 802 l 58 786 l 62 794 l 68 794 l S');
  text('MalaDengue',81,48,18,1);text('SCREENING REPORT',82,62,9,1,teal);
  const stamp=new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kuala_Lumpur'}).format(new Date(when))+' MYT';
  text('SCREENED ON',400,44,9,1,teal);text(stamp,400,60,11,0,ink);
  y=85;
 }
 function space(h){if(y+h>766)page()}
 function title(label){
  space(100);y+=19;text(label,40,y,14,1,teal);y+=10;rect(40,y,515,1,teal);y+=4;
 }
 function row(label,val,b=0){
  const lines=wrap(val,369,11,b),height=lines.length*14+12;
  space(height);text(label,40,y+15,10,1,muted);
  lines.forEach((s,i)=>text(s,185,y+15+14*i,11,b));y+=height;rect(40,y,515,0.55,'0.82 0.88 0.89');
 }
 const selected=fields=>fields.filter(([k])=>Number(x[k])===1).map(a=>a[1]).join(', ');
 page();
 const urgent=o.risk_level==='High Risk',accent=urgent?'0.65 0.15 0.12':teal;
 const lines=wrap(o.care_advice,475,11),height=51+lines.length*14;
 rect(40,y,515,height,urgent?'1 0.94 0.92':pale);rect(40,y,4,height,accent);
 text(o.clinical_urgency,57,y+24,15,1,accent);
 lines.forEach((s,i)=>text(s,57,y+42+14*i,11));y+=height+5;
 title('Screening summary');
 row('Possible illness',o.screening_result,1);row('Warning sign risk',o.risk_level,1);row('Reason',o.risk_reason);
 title('Patient information');
 const age=Number(x.age_years);
 row('Patient details',(age===0?'Under 1 year':age+(age===1?' year':' years'))+'   /   Day '+x.illness_day+' of illness'+(x.gender?'   /   '+x.gender:'')+(x.pregnant!==''&&x.pregnant!=null?'   /   Pregnant: '+(Number(x.pregnant)?'Yes':'No'):''));
 row('Travel and exposure',selected([...travel,...EXPOSURES])||'Not provided');
 row('Symptoms',selected(SYMPTOMS.filter(([k])=>k!=='fever_in_last_7_days'||!Number(x.fever)))||'None selected');
 row('Warning signs',[selected(WARNINGS),x.oral_intake==='Unable to keep fluids'?'Cannot keep drinks down':''].filter(Boolean).join(', ')||'None selected',urgent?1:0);
 title('Hydration');
 const drink={'Adequate':'Drinking as usual','Reduced':'Drinking less than usual','Unable to keep fluids':'Cannot keep drinks down','Not sure':'Not sure'};
 const signs=selected([['dry_mouth','Dry mouth'],['unusual_thirst','Unusual thirst'],['reduced_urine_output','Passing less urine than usual']]);
 row('Drinking and signs',drink[x.oral_intake]+(signs?' / '+signs:''));
 row('Hydration status',o.hydration_status,1);row('Advice',o.hydration_advice);
 title('Follow-up');
 row('Tests to discuss',o.recommended_test);row('Medicine advice',o.medication_advice);
 row('Rules triggered',o.fired_rules);
 const objects=['','<< /Type /Catalog /Pages 2 0 R >>','',...['Helvetica','Helvetica-Bold'].map(f=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+f+' >>')];
 const kids=[];
 pages.forEach((stream,i)=>{
  stream+='0.8 0.87 0.88 rg 40 62 515 1 re f\nBT '+muted+' rg /F1 9 Tf 40 46 Td (Educational use only. This screening cannot confirm or rule out illness.) Tj ET\nBT /F0 9 Tf 40 31 Td (Private health information. Keep this report secure.) Tj ET\nBT /F1 9 Tf 505 31 Td ('+(i+1)+' / '+pages.length+') Tj ET\n';
  const id=objects.length;kids.push(id+' 0 R');
  objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F0 3 0 R /F1 4 0 R >> >> /Contents '+(id+1)+' 0 R >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream');
 });
 objects[2]='<< /Type /Pages /Count '+pages.length+' /Kids ['+kids.join(' ')+'] >>';
 let pdf='%PDF-1.4\n',xref='xref\n0 '+objects.length+'\n0000000000 65535 f \n';
 for(let i=1;i<objects.length;i++){
  xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=i+' 0 obj\n'+objects[i]+'\nendobj\n';
 }
 return pdf+xref+'trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF\n';
}
function exportResult(){
 if(!complete.warnings)return;
 const pdf=screeningPDF(answers,MalaRules.evaluate(answers),screenedAt);
 const url=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}));
 const a=document.createElement('a');a.href=url;a.download='MalaDengue_Result_'+screenedAt.slice(0,19).replace(/:/g,'-')+'Z.pdf';
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function render(){let page=route();
 if(edition==='PUBLIC'&&page==='history')page='home';

 if(!['home','patient','symptoms','warnings','results','explanation','about','help','history'].includes(page))page='home';if(['symptoms','warnings','results','explanation'].includes(page)&&!complete.patient)page='patient';
if(['warnings','results','explanation'].includes(page)&&!complete.symptoms)page='symptoms';
if(['results','explanation'].includes(page)&&!complete.warnings)page='warnings';const views={home,patient,symptoms,warnings,results,explanation,about,help};main.innerHTML=views[page]();document.querySelectorAll('.site-nav a').forEach(a=>a.classList.toggle('selected',a.dataset.link===page||(a.dataset.link==='patient'&&['symptoms','warnings','results','explanation'].includes(page))));document.getElementById('site-nav').classList.remove('open');document.querySelector('#nav-toggle').setAttribute('aria-expanded','false');main.focus({preventScroll:true});window.scrollTo(0,0);}
function takeChecks(form,fields){const fd=new FormData(form);for(const [k] of fields)answers[k]=fd.has(k)?1:0;}
document.addEventListener('input',e=>{
 const t=e.target;
 if(!t.form||!t.name)return;
 
 answers[t.name]=t.type==='checkbox'?Number(t.checked):t.value;
 if(t.type==='checkbox'&&t.checked){
   for(const [keys,exclusive] of [[travelKeys,['exposure_none','exposure_unsure']],[drinkKeys,['hydration_none']],[warningKeys,['warnings_none']]]){
    if(!keys.includes(t.name))continue;
    for(const k of keys)if(k!==t.name&&(exclusive.includes(t.name)||exclusive.includes(k))){
     answers[k]=0;if(t.form.elements[k])t.form.elements[k].checked=false;
    }
   }
 }
 if(t.form.id==='warnings-form'){
   const alertBox=document.getElementById('urgent');
   alertBox.hidden=!(WARNINGS.some(([k])=>answers[k])||answers.oral_intake==='Unable to keep fluids');
   for(const k of ['warnings_none','hydration_none'])t.form.elements[k].setCustomValidity('');
 }
 const pairs={fever:'fever_in_last_7_days',severe_joint_pain:'joint_pain',persistent_vomiting:'vomiting',severe_abdominal_pain:'abdominal_pain'};
 for(const [child,parent] of Object.entries(pairs)){
  const set=(k,n)=>{answers[k]=n;if(t.form.elements[k])t.form.elements[k].checked=!!n;};
  if(t.name===child&&t.checked)set(parent,1);
  if(t.name===parent&&!t.checked&&answers[child]){
    if(t.form.elements[child])set(child,0);else set(parent,1);
  }
 }
 if(t.form.id==='patient-form')complete.patient=false;
 if(t.form.id!=='warnings-form')complete.symptoms=false;
 complete.warnings=false;
});
document.addEventListener('submit',e=>{
 const f=e.target;e.preventDefault();
 if(!f.reportValidity())return;
 const fd=new FormData(f);
 if(f.id==='patient-form'){
  answers.age_years=Number(fd.get('age_years'));answers.illness_day=Number(fd.get('illness_day'));
  answers.gender=fd.get('gender')||'';answers.pregnant=fd.get('pregnant')||'';
  takeChecks(f,[...travel,...EXPOSURES]);
  answers.exposure_answer=answers.exposure_unsure?'Not sure':answers.exposure_none?'None':travelKeys.some(k=>answers[k])?'Reported':'Skipped';
  complete.patient=true;go('symptoms');
 }else if(f.id==='symptoms-form'){
  takeChecks(f,SYMPTOMS);complete.symptoms=true;go('warnings');
 }else if(f.id==='warnings-form'){
  for(const keys of [warningKeys,drinkKeys]){
    if(!keys.some(k=>fd.has(k))){
     const box=f.elements[keys.at(-1)];box.setCustomValidity('Select a symptom or choose None of these.');box.reportValidity();return;
    }
    takeChecks(f,keys.map(k=>[k]));
  }
  answers.oral_intake=String(fd.get('oral_intake'));
  complete.warnings=true;screenedAt=new Date().toISOString();go('results');
 }
});
document.addEventListener('click',e=>{

 if(e.target.closest('#restart')||e.target.closest('a[href="#/patient"]')&&['home','help','about','history'].includes(route())){resetForm();go('patient');return;}
 if(e.target.closest('#download-result')){exportResult();return;}

});
document.getElementById('nav-toggle').addEventListener('click',()=>{const nav=document.getElementById('site-nav'),open=nav.classList.toggle('open');document.getElementById('nav-toggle').setAttribute('aria-expanded',String(open));});
window.addEventListener('hashchange',render);
 if(edition!=='PUBLIC'&&!location.hash)go('history');else render();
