/* MalaDengue v5: educational rules. Disease scores are illustrative heuristics.
   Not clinical prediction, diagnosis or safety triage. Source labels NEVER enter these rules. */
(function(root){ 'use strict';
const CATALOG={
R01:['Malaria clues','Fever with chills'],R02:['Malaria clues','Fever with sweating'],R03:['Malaria clues','Fever with malaria exposure'],R04:['Malaria clues','Fever, headache and fatigue'],R05:['Malaria clues','Fever, nausea and loss of appetite'],
R06:['Dengue clues','Fever and pain behind the eyes'],R07:['Dengue clues','Fever and skin rash'],R08:['Dengue clues','Fever, headache and muscle pain'],R09:['Dengue clues','Fever and dengue outbreak exposure'],R10:['Dengue clues','Fever and joint pain'],R11:['Dengue clues','Fever with mucosal bleeding'],
R12:['Chikungunya clues','Fever and joint pain'],R13:['Chikungunya clues','Joint pain and rash'],R14:['Chikungunya clues','Severe joint pain'],R15:['Chikungunya clues','Fever and joint swelling'],R16:['Chikungunya clues','Fever, joint and muscle pain'],
R17:['Zika clues','Rash and conjunctivitis'],R18:['Zika clues','Rash and joint pain'],R19:['Zika clues','Conjunctivitis and joint pain'],R20:['Zika clues','Rash and headache'],R21:['Zika clues','Zika exposure and rash/red eyes'],R22:['Chikungunya clues','Chikungunya exposure and joint pain'],
R23:['Influenza clues','Fever and cough'],R24:['Influenza clues','Cough and sore throat'],R25:['Influenza clues','Cough and nasal congestion'],R26:['Influenza clues','Fever, chills and cough'],R27:['Influenza clues','Fever and runny nose'],R28:['Zika clues','Rash and red eyes without fever'],
R29:['Screening conclusion','One qualifying mosquito-borne illness only'],R30:['Screening conclusion','Two or more qualifying illnesses'],R31:['Screening conclusion','No qualifying illness'],R32:['Screening conclusion','Only influenza qualifies'],
R33:['Risk assessment','Severe bleeding reported'],R34:['Risk assessment','Shock reported'],R35:['Risk assessment','Confusion or seizures reported'],R36:['Risk assessment','Difficulty breathing reported'],R37:['Risk assessment','Persistent vomiting reported'],R38:['Risk assessment','Severe abdominal pain reported'],R39:['Risk assessment','Mucosal bleeding reported'],R40:['Risk assessment','Reduced urine output reported'],R41:['Risk assessment','Unable to keep fluids down'],R42:['Risk assessment','Jaundice reported'],R43:['Risk assessment','Extreme weakness reported'],R44:['Risk assessment','No R33–R43 warning or uncertain history'],R45:['Risk assessment','Pregnancy, age under five or age 65+'],
R46:['Hydration','Drinking normally without dry mouth, unusual thirst or reduced urine'],R47:['Hydration','Drinking less, dry mouth or unusual thirst without R48'],R48:['Hydration','Unable to drink or reduced urine output'],R49:['Hydration advice','No warnings and R46'],R50:['Hydration advice','No warnings and R47'],R51:['Hydration advice','Any R33–R43 warning'],
R52:['Testing','Malaria candidate or fever with malaria exposure'],R53:['Testing','Dengue qualifies and illness day is 1–7'],R54:['Testing','Dengue qualifies and illness day is above 7'],R55:['Testing','Chikungunya qualifies'],R56:['Testing','Zika qualifies'],R57:['Testing','Influenza qualifies'],
R58:['Advice','Any R33–R43 warning'],R59:['Advice','R52 without warnings'],R60:['Medication safety','Dengue, Zika or chikungunya qualifies, or fever with dengue outbreak exposure'],R61:['Advice','Chikungunya qualifies'],R62:['Advice','R45 without warnings or R52'],R63:['Advice','Influenza qualifies'],R64:['Advice','No warnings, R52 or R45'],R65:['Advice','More than one qualifying illness']
};
const consequences=[
'Show one mosquito-borne possibility','List all qualifying illnesses','Report an inconclusive result','Show influenza as the comparison illness',
...Array(11).fill('Flag high risk and trigger emergency review'),
'Flag provisional low warning risk','Mark for priority review','Record no fluid concerns','Flag possible dehydration','Flag concerning hydration','Continue oral fluids as tolerated','Suggest small sips if safe','Prioritise emergency fluid assessment','Request urgent malaria assessment and blood smears','Show early dengue tests','Show later dengue tests','Consider chikungunya testing','Consider Zika testing','Consider influenza testing','Seek emergency care now','Seek immediate malaria assessment','Add medicine precautions','Mention persistent joint pain','Arrange same-day review','Explain the respiratory comparison','Recommend medical review','Explain why several tests may be needed'];
consequences.forEach((effect,i)=>CATALOG['R'+(29+i)][2]=effect);
CATALOG.R66=['Hydration','Drinking ability is unknown and there are no other hydration signs','Ask for a hydration review'];
CATALOG.R67=['Risk assessment','Exposure or drinking history is uncertain without listed warnings','Keep risk open for review'];
function evaluate(x){
  const effects={},fired=[],scores={Malaria:0,Dengue:0,Chikungunya:0,Zika:0,Influenza:0};
  const yes=k=>Number(x[k]||0)===1;
  const fire=(id,ok,disease,points)=>{if(ok){fired.push(id);if(disease){scores[disease]+=points;effects[id]='+'+points+' for '+disease;}}return !!ok;};
  const f=yes('fever')||yes('fever_in_last_7_days');
  fire('R01',f&&yes('chills'),'Malaria',2);
  fire('R02',f&&yes('sweating'),'Malaria',2);
  fire('R03',f&&yes('malaria_exposure'),'Malaria',4);
  fire('R04',f&&yes('headache')&&yes('fatigue'),'Malaria',1);
  fire('R05',f&&yes('nausea')&&yes('loss_of_appetite'),'Malaria',1);
  fire('R06',f&&yes('pain_behind_eyes'),'Dengue',3);
  fire('R07',f&&yes('skin_rash'),'Dengue',1.5);
  fire('R08',f&&yes('muscle_pain')&&yes('headache'),'Dengue',2);
  fire('R09',f&&yes('dengue_outbreak_exposure'),'Dengue',3);
  fire('R10',f&&yes('joint_pain'),'Dengue',1);
  fire('R11',f&&yes('mucosal_bleeding'),'Dengue',2);
  fire('R12',f&&yes('joint_pain'),'Chikungunya',2);
  fire('R13',yes('joint_pain')&&yes('skin_rash'),'Chikungunya',1.5);
  fire('R14',yes('severe_joint_pain'),'Chikungunya',4);
  fire('R15',f&&yes('joint_swelling'),'Chikungunya',3);
  fire('R16',f&&yes('joint_pain')&&yes('muscle_pain'),'Chikungunya',1);
  fire('R17',yes('skin_rash')&&yes('conjunctivitis'),'Zika',5);
  fire('R18',yes('skin_rash')&&yes('joint_pain'),'Zika',2);
  fire('R19',yes('conjunctivitis')&&yes('joint_pain'),'Zika',3);
  fire('R20',yes('skin_rash')&&yes('headache'),'Zika',1);
  fire('R21',yes('zika_exposure')&&(yes('skin_rash')||yes('conjunctivitis')),'Zika',3);
  fire('R22',yes('chikungunya_exposure')&&yes('joint_pain'),'Chikungunya',3);
  fire('R23',f&&yes('cough'),'Influenza',3);
  fire('R24',yes('cough')&&yes('sore_throat'),'Influenza',3);
  fire('R25',yes('cough')&&yes('nasal_congestion'),'Influenza',2);
  fire('R26',f&&yes('chills')&&yes('cough'),'Influenza',1);
  fire('R27',f&&yes('runny_nose'),'Influenza',2);
  fire('R28',yes('skin_rash')&&!f&&yes('conjunctivitis'),'Zika',2);
  const ranked=Object.keys(scores).sort((a,b)=>scores[b]-scores[a]||a.localeCompare(b));
  const top=scores[ranked[0]];
  const candidates=ranked.filter(d=>scores[d]>=3 && scores[d]>=top-1.5);
  let screening;
  if(!candidates.length){screening='Inconclusive — clinical assessment needed';fire('R31',true);}
  else if(candidates.length>1){screening='Multiple possible illnesses: '+candidates.join(', ');fire('R30',true);}
  else if(candidates[0]==='Influenza'){screening='Possible Influenza (not mosquito-borne)';fire('R32',true);}
  else {screening='Possible '+candidates[0];fire('R29',true);}
  const danger=[];
  const warn={severe_bleeding:['R33','severe bleeding'],shock:['R34','shock'],confusion_or_seizures:['R35','confusion or seizures'],breathing_difficulty:['R36','difficulty breathing'],persistent_vomiting:['R37','persistent vomiting'],severe_abdominal_pain:['R38','severe abdominal pain'],mucosal_bleeding:['R39','mucosal bleeding'],reduced_urine_output:['R40','reduced urine output'],jaundice:['R42','jaundice'],extreme_weakness:['R43','extreme weakness']};
  for(const [k,[rid,label]] of Object.entries(warn)){if(yes(k)){danger.push(label);fire(rid,true);}}
  if(x.oral_intake==='Unable to keep fluids'){danger.push('unable to keep drinks down');fire('R41',true);}
  const uncertain=x.oral_intake==='Not sure'||yes('exposure_unsure')||x.exposure_answer==='Skipped';
  const risk_level=danger.length?'High Risk':uncertain?'Needs review':'Low Risk (provisional)';
  const risk_reason=danger.length?'Warning sign(s): '+[...new Set(danger)].join(', '):uncertain?'Some answers are unknown. Follow the advice above.':'No listed warning signs reported. This does not rule out illness.';
  if(!danger.length)fire(uncertain?'R67':'R44',true);
  const priority=yes('pregnant')||Number(x.age_years)<5||Number(x.age_years)>=65;
  if(priority)fire('R45',true);
  let hydration_status;
  if(x.oral_intake==='Unable to keep fluids'||yes('reduced_urine_output')){hydration_status='Concerning hydration';fire('R48',true);}
  else if(x.oral_intake==='Reduced'||yes('dry_mouth')||yes('unusual_thirst')){hydration_status='Possible dehydration';fire('R47',true);}
  else if(x.oral_intake==='Not sure'){hydration_status='Needs further assessment';fire('R66',true);}
  else{hydration_status='No hydration concerns reported';fire('R46',true);}
  let hydration_advice;
  if(risk_level==='High Risk'){hydration_advice='Seek emergency care now. The medical team should assess fluid needs.';fire('R51',true);}
  else if(hydration_status==='Possible dehydration'){hydration_advice='If alert and able to swallow, take small, frequent sips of water or oral rehydration solution. Seek medical review.';fire('R50',true);}
  else if(x.oral_intake==='Not sure'){hydration_advice='Ask a healthcare professional to check how well you are drinking.';}
  else{hydration_advice='Drink regularly as tolerated. Watch for reduced urine output or new warning signs.';fire('R49',true);}
  const tests=[];
  const malariaAlert=candidates.includes('Malaria')||f&&yes('malaria_exposure');
  if(malariaAlert){tests.push('Urgent thick and thin blood smears for malaria. A rapid test may also be used.');fire('R52',true);}
  if(candidates.includes('Dengue')){
    if(Number(x.illness_day)<=7){tests.push('Dengue testing through day 7 (NAAT or NS1 antigen, plus IgM)');fire('R53',true);}
    else{tests.push('Dengue testing after day 7 (IgM first)');fire('R54',true);}
  }
  if(candidates.includes('Chikungunya')){tests.push('Clinician-directed chikungunya PCR/serology according to illness day');fire('R55',true);}
  if(candidates.includes('Zika')){tests.push('Clinician-directed Zika testing based on exposure, timing and pregnancy');fire('R56',true);}
  if(candidates.includes('Influenza')){tests.push('Clinical assessment; consider influenza test where appropriate');fire('R57',true);}
  if(!tests.length)tests.push('Clinical assessment and clinician-selected laboratory testing');
  let clinical_urgency,care_advice,medication_advice;
  if(risk_level==='High Risk'){
    clinical_urgency='Emergency assessment now';
    care_advice='Seek emergency care immediately. Do not wait for test results.';fire('R58',true);
  }else if(malariaAlert){
    clinical_urgency='Get checked for malaria now';
    care_advice='Seek immediate assessment for malaria. Mention any travel or exposure, even if another illness scored higher.';fire('R59',true);
  }else if(priority){
    clinical_urgency='Priority same-day clinical review';
    care_advice='Arrange prompt clinical review, particularly for pregnancy or higher-risk age groups.';fire('R62',true);
  }else{
    clinical_urgency='Clinical assessment recommended';
    care_advice='Arrange a medical review and watch for new warning signs.';fire('R64',true);
  }
  if(candidates.length>1){care_advice+=' Symptoms overlap, so a clinician may need to check for several infections.';fire('R65',true);}
  if(candidates.includes('Chikungunya')){fire('R61',true);care_advice+=' Mention any persistent joint pain.';}
  if(candidates.includes('Influenza')){fire('R63',true);care_advice+=' Influenza is a respiratory illness.';}
  if((f&&yes('dengue_outbreak_exposure'))||candidates.some(d=>['Dengue','Chikungunya','Zika'].includes(d))){
    medication_advice='Avoid aspirin and ibuprofen for fever until dengue is ruled out. Ask a clinician about paracetamol.';fire('R60',true);
  }else if(malariaAlert){
    medication_advice='Antimalarial medicine must be selected by a clinician after urgent testing.';
  }else{
    medication_advice='Ask a clinician before taking medicines; do not self-diagnose.';
  }
  return {effects,screening_result:screening,possible_diseases:candidates.join(', ')||'Not identified',risk_level,risk_reason,hydration_status,hydration_advice,recommended_test:tests.join('; '),clinical_urgency,care_advice,medication_advice,fired_rules:fired.join(', '),clinical_review_required:'Yes',scores,rule_ids:fired,candidates};
}
root.MalaRules={evaluate,catalog:CATALOG};
if(typeof module!=='undefined'&&module.exports)module.exports={evaluate,catalog:CATALOG};
})(typeof window!=='undefined'?window:globalThis);
