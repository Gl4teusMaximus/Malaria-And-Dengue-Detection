/* MalaDengue educational rule engine: 40 proposed IF–THEN rules.
   Browser-only academic demonstration; NOT medical diagnosis or triage.
   No network requests, patient data remains in memory until page reload. */
(function(root) {
  'use strict';
  function evaluate(x) {
    const fired=[];
    const add=(id,category,condition,conclusion)=>fired.push({id,category,condition,conclusion});
    const y=key=>Boolean(x[key]);
    const d='Disease screening', r='Risk assessment', h='Hydration', t='Recommended tests', c='Care and advice';
    const fever=y('fever_in_last_7_days');
    let malaria=false, dengue=false;
    // R01–R08: symptom/exposure screening heuristics only.
    if(fever&&y('malaria_exposure')&&y('chills')){malaria=true;add('R01',d,'Recent fever + malaria exposure + chills','Malaria suspected');}
    if(fever&&y('malaria_exposure')&&y('sweating')){malaria=true;add('R02',d,'Recent fever + malaria exposure + sweating','Malaria suspected');}
    if(fever&&y('malaria_exposure')&&y('headache')&&y('fatigue')){malaria=true;add('R03',d,'Recent fever + malaria exposure + headache + fatigue','Malaria suspected');}
    if(fever&&y('malaria_exposure')&&y('nausea')&&y('loss_of_appetite')){malaria=true;add('R04',d,'Recent fever + malaria exposure + nausea + loss of appetite','Malaria suspected');}
    if(fever&&y('dengue_outbreak_exposure')&&y('joint_pain')){dengue=true;add('R05',d,'Recent fever + dengue outbreak exposure + joint pain','Dengue suspected');}
    if(fever&&y('dengue_outbreak_exposure')&&y('skin_rash')){dengue=true;add('R06',d,'Recent fever + dengue outbreak exposure + skin rash','Dengue suspected');}
    if(fever&&y('dengue_outbreak_exposure')&&y('pain_behind_eyes')){dengue=true;add('R07',d,'Recent fever + dengue outbreak exposure + pain behind eyes','Dengue suspected');}
    if(fever&&y('dengue_outbreak_exposure')&&y('headache')&&y('muscle_pain')){dengue=true;add('R08',d,'Recent fever + dengue outbreak exposure + headache + muscle pain','Dengue suspected');}
    let screeningResult='Inconclusive';
    if(malaria&&dengue){screeningResult='Both malaria and dengue possible';add('R09',d,'Malaria suspected + dengue suspected',screeningResult);}
    else if(malaria){screeningResult='Suspected Malaria';add('R10',d,'Malaria suspected + dengue not suspected',screeningResult);}
    else if(dengue){screeningResult='Suspected Dengue';add('R11',d,'Dengue suspected + malaria not suspected',screeningResult);}
    else{add('R12',d,'No malaria or dengue screening rule triggered','Other illnesses possible; seek clinical evaluation');}
    // R13–R24: warning-sign assessment; red flags always precede reassuring messages.
    const highReasons=[];
    const checks=[
      ['R13','severe_bleeding','Severe bleeding'],
      ['R14','confusion_or_seizures','Confusion or seizures'],
      ['R15','breathing_difficulty','Difficulty breathing'],
      ['R16','persistent_vomiting','Persistent vomiting'],
      ['R17','severe_abdominal_pain','Severe abdominal pain'],
      ['R18','mucosal_bleeding','Mucosal bleeding'],
      ['R19','reduced_urine_output','Reduced urine output']
    ];
    for(const [id,key,label] of checks){if(y(key)){highReasons.push(label);add(id,r,label+' reported','High Risk; urgent/emergency clinical assessment');}}
    const intake=x.oral_intake||'';
    if(intake==='Unable to keep fluids'){highReasons.push('Unable to keep fluids down');add('R20',r,'Unable to keep fluids down','High Risk; urgent fluid assessment');}
    if(y('jaundice')&&malaria){highReasons.push('Jaundice with suspected malaria');add('R21',r,'Jaundice + malaria suspected','High Risk; evaluate for malaria complications');}
    if(y('extreme_weakness')){highReasons.push('Extreme weakness');add('R22',r,'Extreme weakness reported','High Risk; urgent clinical assessment');}
    const high=highReasons.length>0;
    const nonmatchingJaundice=y('jaundice')&&!malaria;
    const redFlags=['severe_bleeding','confusion_or_seizures','breathing_difficulty','persistent_vomiting','severe_abdominal_pain','mucosal_bleeding','reduced_urine_output','jaundice','extreme_weakness'];
    let riskLevel='Needs Clinical Review';
    if(high)riskLevel='High Risk';
    else if(nonmatchingJaundice)riskLevel='Needs Clinical Review';
    else if(x.warning_assessment_completed&&redFlags.every(key=>!y(key))&&['Adequate','Reduced'].includes(intake)){
      riskLevel='Low Risk (provisional)';
      add('R23',r,'No listed warning signs + able to drink + assessment completed','Low Risk (provisional; not medical clearance)');
    }
    const priorityReview=y('pregnant')||Number.isInteger(x.age_years)&&x.age_years<5;
    if(priorityReview)add('R24',r,'Pregnant or younger than 5 years','Priority clinician review');
    // R25–R30: mutually prioritized hydration state and advice.
    const dry=y('dry_mouth'), reducedUrine=y('reduced_urine_output');
    let hydrationStatus='Not assessed';
    if(intake==='Unable to keep fluids'||reducedUrine){hydrationStatus='Concerning hydration/intake';add('R27',h,'Unable to keep fluids or reduced urine output',hydrationStatus);}
    else if(intake==='Adequate'&&!dry){hydrationStatus='No dehydration concern reported';add('R25',h,'Adequate intake + no dry mouth + normal urine output reported',hydrationStatus);}
    else if(['Adequate','Reduced'].includes(intake)&&(intake==='Reduced'||dry)){hydrationStatus='Possible mild dehydration';add('R26',h,'Reduced oral intake or dry mouth; no reduced urine output',hydrationStatus);}
    let hydrationAdvice='Ask a clinician to evaluate hydration status.';
    if(hydrationStatus==='Concerning hydration/intake'||high){hydrationAdvice='Urgent clinician-managed fluid assessment. Do not force fluids if swallowing is unsafe.';add('R30',h,'Concerning hydration status or High Risk',hydrationAdvice);}
    else if(hydrationStatus==='No dehydration concern reported'&&intake==='Adequate'){hydrationAdvice='Continue oral fluids as tolerated; monitor urination.';add('R28',h,'No dehydration concern + adequate intake',hydrationAdvice);}
    else if(hydrationStatus==='Possible mild dehydration'&&!y('confusion_or_seizures')&&!y('breathing_difficulty')){hydrationAdvice='Small, frequent sips of water or ORS if safe to swallow; arrange clinical review.';add('R29',h,'Possible mild dehydration + no confusion or breathing difficulty',hydrationAdvice);}
    // R31–R34: test recommendations (retain both tests when both illnesses possible).
    const recommendedTests=[];
    if(malaria){recommendedTests.push('Urgent malaria rapid diagnostic test (RDT) plus confirmatory blood-smear microscopy');add('R31',t,'Malaria suspected',recommendedTests.at(-1));}
    const day=Number(x.illness_day)||1;
    if(dengue&&day<=7){recommendedTests.push('Clinician-directed dengue NS1/NAAT (RT-PCR) and IgM testing as appropriate');add('R32',t,'Dengue suspected + illness day 1-7',recommendedTests.at(-1));}
    if(dengue&&day>7){recommendedTests.push('Clinician-directed dengue IgM testing and assessment');add('R33',t,'Dengue suspected + illness day >7',recommendedTests.at(-1));}
    if(malaria&&dengue)add('R34',t,'Both malaria and dengue suspected','Evaluate and test for BOTH infections');
    if(recommendedTests.length===0)recommendedTests.push('Consult a clinician for appropriate testing; symptoms alone cannot confirm a diagnosis');
    // R35–R40: care, medication safety, emergency priority.
    if(dengue&&riskLevel.startsWith('Low'))add('R35',c,'Dengue suspected + provisional Low Risk','Same-day clinical assessment and monitoring for dengue warning signs, especially as fever falls');
    if(dengue&&high)add('R36',c,'Dengue suspected + High Risk','Emergency hospital evaluation for suspected dengue with warning signs');
    if(malaria&&riskLevel.startsWith('Low'))add('R37',c,'Malaria suspected + provisional Low Risk','Urgent same-day malaria testing and clinician-directed treatment evaluation');
    if(malaria&&high)add('R38',c,'Malaria suspected + High Risk','Emergency hospital evaluation for possible severe malaria');
    let medicationAdvice='Do not start medicines for a suspected infection without advice from a healthcare professional.';
    if(dengue){medicationAdvice='Avoid aspirin, ibuprofen and other NSAIDs; consult a clinician about paracetamol.';add('R39',c,'Dengue suspected',medicationAdvice);}
    let clinicalUrgency,careAdvice;
    if(high){clinicalUrgency='Emergency hospital assessment now';careAdvice='Seek emergency medical assessment now. Do not delay care for this website result.';add('R40',c,'High Risk due to warning signs','Emergency hospital assessment; overrides routine advice');}
    else if(riskLevel==='Needs Clinical Review'){clinicalUrgency='Prompt clinical assessment';careAdvice='Arrange prompt medical assessment; jaundice or incomplete risk assessment needs professional review.';}
    else if(priorityReview){clinicalUrgency='Priority same-day clinical assessment';careAdvice='Arrange priority same-day clinical assessment, particularly for suspected malaria.';}
    else if(malaria){clinicalUrgency='Urgent same-day assessment';careAdvice='Seek urgent same-day assessment and malaria testing; do not rely on symptom screening.';}
    else if(dengue){clinicalUrgency='Same-day clinical assessment';careAdvice='Arrange same-day assessment for possible dengue and watch for warning signs.';}
    else{clinicalUrgency='Clinical review recommended';careAdvice='A clinician can investigate other causes of symptoms, even if these screening rules are inconclusive.';}
    if(nonmatchingJaundice&&!high)careAdvice='Jaundice requires prompt clinical evaluation even though the malaria screening rules were not triggered.';
    if(!high&&priorityReview)careAdvice='Priority clinical evaluation is recommended because of age or pregnancy. '+careAdvice;
    const riskReason=highReasons.length?highReasons.join(', ')+' reported.':nonmatchingJaundice?'Jaundice was reported; cannot assume low risk.':'No listed red flags were reported in this form; complications are still possible.';
    return {screening_result:screeningResult, malaria_suspected:malaria,dengue_suspected:dengue,risk_level:riskLevel,risk_reason:riskReason,hydration_status:hydrationStatus,hydration_advice:hydrationAdvice,recommended_tests:recommendedTests,clinical_urgency:clinicalUrgency,care_advice:careAdvice,medication_advice:medicationAdvice,priority_review:priorityReview,fired_rules:fired,fired_count:fired.length,urgent:high};
  }
  const api={evaluate};
  root.MalaRules=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
