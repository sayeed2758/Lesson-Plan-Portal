/* EZEE VISION CHAMPUA — Shared Homework Tracker */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const STATUS = ['Submitted', 'Not Done', 'Incomplete', 'Excused', 'Not Checked'];
  const state = { user: null, allowed: false, students: [], assignments: [], unsubStudents: null, unsubAssignments: null,
    currentEdit: null, draftClassNumber: '4', draftBatch: 'Evening', draftStudents: [], busy: false, classNumber: '4', batch: 'Evening', month: monthKey() };
  const els = {
    classSelect: $('#homeworkClassSelect'), batchSelect: $('#homeworkBatchSelect'),
    loginRequired: $('#homeworkLoginRequired'), loginMessage: $('#homeworkLoginMessage'), workspace: $('#homeworkWorkspace'), authState: $('#homeworkAuthState'), authText: $('#homeworkAuthText'),
    panel: $('#homeworkPanel'), editor: $('#homeworkEditor'), editorTitle: $('#homeworkEditorTitle'),
    subject: $('#homeworkSubject'), topic: $('#homeworkTopic'), given: $('#homeworkGivenDate'), due: $('#homeworkDueDate'), description: $('#homeworkAssignmentDescription'),
    checks: $('#homeworkStudentChecks'), studentCount: $('#homeworkStudentCount'), message: $('#homeworkFormMessage'),
    newButton: $('#homeworkNewAssignment'), cancelButton: $('#homeworkCancelEdit'), saveButton: $('#homeworkSaveAssignment'),
    month: $('#homeworkMonth'), subjectFilter: $('#homeworkSubjectFilter'), stats: $('#homeworkMonthStats'),
    assignments: $('#homeworkAssignmentList'), studentSummary: $('#homeworkStudentSummary')
  };
  function monthKey() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; }
  function todayKey() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
  function esc(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function notify(message, error=false) { const node=$('#toast'); if(!node)return; node.textContent=message; node.classList.toggle('is-error',error); node.classList.add('show'); clearTimeout(window.__evHomeworkToast); window.__evHomeworkToast=setTimeout(()=>node.classList.remove('show','is-error'),4200); }
  function formatDate(value) { if(!value)return '—'; const parts=String(value).split('-').map(Number); if(parts.length!==3)return value; return new Intl.DateTimeFormat('en-IN',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(parts[0],parts[1]-1,parts[2])); }
  function currentStudents() { return state.students.filter(s=>s.active!==false && String(s.classNumber)===state.classNumber && s.batch===state.batch)
    .sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),undefined,{sensitivity:'base'})); }
  function assignmentCounts(record) { const counts={Submitted:0,'Not Done':0,Incomplete:0,Excused:0,'Not Checked':0}; (record.entries||[]).forEach(e=>{if(counts[e.status]!==undefined)counts[e.status]++;}); return counts; }
  function showEditor(show) { if(els.editor) els.editor.hidden=!show; if(!show) state.currentEdit=null; }
  function setMessage(message) { if(!els.message)return; els.message.textContent=message; els.message.hidden=!message; }
  function renderAccessState() {
    const ok=Boolean(state.user&&state.allowed);
    if(els.loginRequired) els.loginRequired.hidden=ok;
    if(els.workspace) els.workspace.hidden=!ok;
    if(els.authState) els.authState.classList.toggle('is-online',ok);
    if(els.authText) els.authText.textContent=ok?`Shared homework access · ${state.user.email||'Teacher account'}`:(state.user?'Signed in, but this email is not approved for shared Homework':'Teacher sign-in required');
    if(els.loginMessage) els.loginMessage.textContent=state.user&&!state.allowed?`You are signed in as ${state.user.email||'this account'}, but this email is not approved for shared Homework access. Ask the administrator to authorise it.`:'Sign in with an approved institute teacher email to create and review shared homework records.';
  }
  function setAuth(user, allowed) {
    state.user=user||null; state.allowed=Boolean(user&&allowed); renderAccessState();
    if(!state.allowed) { state.unsubStudents?.(); state.unsubAssignments?.(); state.unsubStudents=null; state.unsubAssignments=null; state.students=[]; state.assignments=[]; showEditor(false); render(); return; }
    startListeners();
  }
  function startListeners() {
    const cloud=window.EVCloud; if(!cloud?.configured||!state.allowed)return;
    if(state.unsubStudents && state.unsubAssignments)return;
    state.unsubStudents?.(); state.unsubAssignments?.();
    state.unsubStudents=cloud.listenAttendanceStudents(items=>{state.students=Array.isArray(items)?items:[]; if(!state.currentEdit)render(); else renderCheckRows();},err=>notify(err.message||'Could not load students for homework.',true));
    state.unsubAssignments=cloud.listenHomeworkAssignments(items=>{state.assignments=Array.isArray(items)?items:[]; render();},err=>notify(err.message||'Could not load shared homework assignments. Publish the updated Firestore Rules.',true));
  }
  function syncHomeworkBatchOptions(preferred) {
    if(!els.batchSelect)return;
    const available=['6','10'].includes(String(els.classSelect?.value||state.classNumber))?['Morning','Evening']:['Evening'];
    const selected=available.includes(preferred)?preferred:'Evening';
    els.batchSelect.innerHTML=available.map(batch=>`<option value="${batch}">${batch} Batch</option>`).join('');
    els.batchSelect.value=selected;
  }
  function contextChanged() {
    if(state.currentEdit || (els.editor && !els.editor.hidden)) showEditor(false);
    state.classNumber=els.classSelect?.value||'4'; state.batch=els.batchSelect?.value||'Evening';
    render();
  }
  function matchingAssignments() {
    const subject=(els.subjectFilter?.value||'').trim().toLowerCase();
    return state.assignments.filter(a=>String(a.classNumber)===state.classNumber && a.batch===state.batch && String(a.givenDate||'').startsWith(state.month)
      && (!subject||String(a.subject||'').toLowerCase().includes(subject)))
      .sort((a,b)=>String(b.givenDate||'').localeCompare(String(a.givenDate||'')) || String(b.updatedAtClient||'').localeCompare(String(a.updatedAtClient||'')));
  }
  function renderCheckRows(existingEntries=null) {
    if(!els.checks)return;
    const students=state.currentEdit ? (state.currentEdit.entries||[]).map(e=>({id:e.studentRef||e.studentId,studentRef:e.studentRef,studentId:e.studentId,name:e.name})) : state.draftStudents;
    if(!students.length) { els.checks.innerHTML='<div class="attendance-empty-state">No students are registered in this class and batch. Add them in Student Register first.</div>'; if(els.studentCount)els.studentCount.textContent='0 students'; return; }
    if(els.studentCount)els.studentCount.textContent=`${students.length} students`;
    const saved=existingEntries||state.currentEdit?.entries||[];
    els.checks.innerHTML=students.map((student,index)=>{
      const found=saved.find(e=>(student.studentRef&&e.studentRef===student.studentRef)||(!student.studentRef&&e.studentRef===student.id)||String(e.studentId)===String(student.studentId));
      const current=found?.status||'Not Checked';
      return `<article class="homework-check-row" data-homework-student="${esc(student.id)}"><div class="homework-check-identity"><strong>${index+1}. ${esc(student.name)}</strong><small>ID: ${esc(student.studentId)}</small></div><div class="homework-check-controls"><select data-homework-status="${esc(student.id)}" aria-label="Homework status for ${esc(student.name)}">${STATUS.map(status=>`<option value="${status}" ${current===status?'selected':''}>${status}</option>`).join('')}</select><input type="text" maxlength="140" data-homework-remark="${esc(student.id)}" value="${esc(found?.remark||'')}" placeholder="Optional remark" aria-label="Remark for ${esc(student.name)}"></div></article>`;
    }).join('');
  }
  function openNew() {
    if(!state.allowed){notify('Sign in with an approved shared Attendance teacher account first.',true);return;}
    state.currentEdit=null;
    state.draftClassNumber=state.classNumber; state.draftBatch=state.batch; state.draftStudents=currentStudents().map(s=>({...s}));
    if(els.editorTitle)els.editorTitle.textContent=`Create Homework · Class ${state.draftClassNumber} · ${state.draftBatch} Batch`;
    if(els.subject)els.subject.value=''; if(els.topic)els.topic.value=''; if(els.description)els.description.value='';
    if(els.given)els.given.value=todayKey(); if(els.due)els.due.value=todayKey();
    if(els.saveButton)els.saveButton.textContent='Save Homework Record'; setMessage('');
    showEditor(true); renderCheckRows([]); els.subject?.focus({preventScroll:true});
  }
  function openEdit(id) {
    const record=state.assignments.find(a=>a.id===id); if(!record)return;
    if(String(record.classNumber)!==state.classNumber||record.batch!==state.batch){notify('Select this assignment’s class and batch first.',true);return;}
    state.currentEdit=record; state.draftClassNumber=String(record.classNumber); state.draftBatch=record.batch; state.draftStudents=[];
    if(els.editorTitle)els.editorTitle.textContent=`Edit Homework · Class ${state.draftClassNumber} · ${state.draftBatch} Batch`;
    if(els.subject)els.subject.value=record.subject||''; if(els.topic)els.topic.value=record.topic||'';
    if(els.description)els.description.value=record.description||''; if(els.given)els.given.value=record.givenDate||''; if(els.due)els.due.value=record.dueDate||'';
    if(els.saveButton)els.saveButton.textContent='Update Homework Record'; setMessage('');
    showEditor(true); renderCheckRows(record.entries||[]); els.editor?.scrollIntoView({behavior:'smooth',block:'start'});
  }
  function collectEntries() {
    const students=state.currentEdit ? (state.currentEdit.entries||[]).map(e=>({id:e.studentRef||e.studentId,studentRef:e.studentRef,studentId:e.studentId,name:e.name})) : state.draftStudents;
    return students.map(student=>{
      const key=String(student.id);
      const statusNode=Array.from(els.checks?.querySelectorAll('[data-homework-status]')||[]).find(node=>node.dataset.homeworkStatus===key);
      const remarkNode=Array.from(els.checks?.querySelectorAll('[data-homework-remark]')||[]).find(node=>node.dataset.homeworkRemark===key);
      const status=statusNode?.value||'Not Checked';
      const remark=remarkNode?.value.trim()||'';
      return {studentRef:student.studentRef||student.id,studentId:String(student.studentId||''),name:String(student.name||''),status,remark};
    });
  }
  async function save() {
    if(!state.allowed||!window.EVCloud?.configured){setMessage('Approved teacher login is required.');return;}
    const subject=els.subject?.value.trim()||'', topic=els.topic?.value.trim()||'', givenDate=els.given?.value||'', dueDate=els.due?.value||'';
    if(!subject||!topic||!givenDate||!dueDate){setMessage('Subject, Topic, Given Date and Due Date are required.');return;}
    if(dueDate<givenDate){setMessage('Due Date cannot be earlier than Given Date.');return;}
    const entries=collectEntries(); if(!entries.length){setMessage('No students found. Add students in Student Register first.');return;}
    const button=els.saveButton; if(button){button.disabled=true;button.textContent='Saving…';}
    try {
      const record=await window.EVCloud.saveHomeworkAssignment({id:state.currentEdit?.id||'',expectedUpdatedAtClient:state.currentEdit?.updatedAtClient||'',classNumber:state.draftClassNumber,batch:state.draftBatch,subject,topic,description:els.description?.value.trim()||'',givenDate,dueDate,checkedDate:todayKey(),entries});
      state.assignments=state.assignments.filter(a=>a.id!==record.id).concat(record); showEditor(false); render(); notify('Homework saved to the shared institute record. All approved teachers can view and edit it.');
    } catch(error) { setMessage(error.message||'Could not save homework.'); }
    finally { if(button){button.disabled=false;button.textContent=state.currentEdit?'Update Homework Record':'Save Homework Record';} }
  }
  function followupEntries(record) { return (record.entries||[]).filter(e=>['Not Done','Incomplete','Excused'].includes(e.status)); }
  function render() {
    if(!els.assignments)return;
    if(!state.allowed){els.assignments.innerHTML='<div class="attendance-empty-state">Sign in with an approved teacher email to access shared homework records.</div>';return;}
    const assignments=matchingAssignments();
    const aggregate={assignments:assignments.length,assigned:0,submitted:0,notDone:0,incomplete:0,excused:0};
    assignments.forEach(a=>{const c=assignmentCounts(a);aggregate.assigned+=(a.entries||[]).length;aggregate.submitted+=c.Submitted;aggregate.notDone+=c['Not Done'];aggregate.incomplete+=c.Incomplete;aggregate.excused+=c.Excused;});
    if(els.stats)els.stats.innerHTML=[['Assignments',aggregate.assignments],['Student Checks',aggregate.assigned],['Not Done',aggregate.notDone],['Incomplete',aggregate.incomplete],['Excused',aggregate.excused]].map(([label,value])=>`<article class="attendance-report-stat"><span>${label}</span><strong>${value}</strong></article>`).join('');
    els.assignments.innerHTML=assignments.length?assignments.map(a=>{
      const c=assignmentCounts(a); const followups=c['Not Done']+c.Incomplete+c.Excused;
      return `<article class="homework-assignment-card" data-homework-card="${esc(a.id)}"><div class="homework-card-heading"><div><span class="attendance-kicker">${esc(a.subject)}</span><h3>${esc(a.topic)}</h3><p>Class ${esc(a.classNumber)} · ${esc(a.batch)} Batch · Given ${esc(formatDate(a.givenDate))} · Due ${esc(formatDate(a.dueDate))}</p><p class="homework-audit-line">Last updated by ${esc(a.updatedByEmail||a.createdByEmail||'Approved teacher')}</p></div><span class="homework-followup-count">${followups} follow-up</span></div>${a.description?`<p class="homework-card-description">${esc(a.description)}</p>`:''}<div class="homework-status-chips"><span>Submitted <b>${c.Submitted}</b></span><span class="is-danger">Not Done <b>${c['Not Done']}</b></span><span class="is-warning">Incomplete <b>${c.Incomplete}</b></span><span class="is-excused">Excused <b>${c.Excused}</b></span><span>Not Checked <b>${c['Not Checked']}</b></span></div><div class="homework-card-actions"><button type="button" class="attendance-mini-button" data-homework-edit="${esc(a.id)}">Edit</button><button type="button" class="attendance-mini-button" data-homework-print="${esc(a.id)}">Print A4</button><button type="button" class="attendance-mini-button" data-homework-share="${esc(a.id)}">Share PDF · WhatsApp</button><details class="attendance-more-menu"><summary aria-label="More homework actions">•••</summary><div class="attendance-more-menu-popover"><button type="button" data-homework-delete="${esc(a.id)}">Delete Assignment</button></div></details></div></article>`;
    }).join(''):'<div class="attendance-empty-state">No homework assignments found for this class, batch and month. Select New Homework to create one.</div>';
    renderMonthlyStudentSummary(assignments);
  }
  function renderMonthlyStudentSummary(assignments) {
    const students=new Map();
    assignments.forEach(a=>(a.entries||[]).forEach(e=>{
      if(!students.has(String(e.studentId)))students.set(String(e.studentId),{id:e.studentId,name:e.name,notDone:0,incomplete:0,excused:0});
      const item=students.get(String(e.studentId)); if(e.status==='Not Done')item.notDone++; if(e.status==='Incomplete')item.incomplete++; if(e.status==='Excused')item.excused++;
    }));
    const rows=Array.from(students.values()).filter(s=>s.notDone||s.incomplete||s.excused).sort((a,b)=>(b.notDone+b.incomplete+b.excused)-(a.notDone+a.incomplete+a.excused)||a.name.localeCompare(b.name));
    if(!els.studentSummary)return;
    els.studentSummary.innerHTML=rows.length?`<table class="attendance-month-table"><thead><tr><th>Student ID</th><th>Student Name</th><th>Not Done</th><th>Incomplete</th><th>Excused</th><th>Total Follow-up</th></tr></thead><tbody>${rows.map(s=>`<tr><td>${esc(s.id)}</td><td>${esc(s.name)}</td><td class="homework-red-text">${s.notDone}</td><td class="homework-warning-text">${s.incomplete}</td><td>${s.excused}</td><td><strong>${s.notDone+s.incomplete+s.excused}</strong></td></tr>`).join('')}</tbody></table>`:'<div class="attendance-empty-state">No Not Done, Incomplete or Excused homework records for the selected month.</div>';
  }
  function printStyles() { return `@page{size:A4 portrait;margin:12mm}*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff;color:#202820;font:10pt Arial,Helvetica,sans-serif}.ev-print-page{min-height:265mm;padding:9mm;border:1px solid #c8d6ca;border-radius:9px}.ev-print-brand{display:flex;align-items:center;justify-content:center;gap:12px;padding:3mm 2mm 4mm;border-bottom:1px solid #d9e1da}.ev-print-brand img{width:15mm;height:15mm;object-fit:contain}.ev-print-brand h1{margin:0;color:#174833;font-size:16pt}.ev-print-brand p{margin:3px 0 0;color:#58665c;font-size:9pt}.ev-print-title{margin:7mm 0 5mm;text-align:center;color:#174833;font-size:14pt;font-weight:800}.ev-print-subtitle{margin:0 0 5mm;text-align:center;color:#4f5c52;font-size:9pt}.ev-print-table{width:100%;border-collapse:collapse;font-size:9pt}.ev-print-table th,.ev-print-table td{border:1px solid #aeb8b0;padding:7px;text-align:left}.ev-print-table th{background:#eef3ee}.ev-print-summary{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:6mm 0}.ev-print-stat{padding:8px;border:1px solid #cbd5cd;border-radius:7px}.ev-print-stat small{display:block;color:#647067}.ev-print-stat b{display:block;margin-top:4px;font-size:15pt;color:#174833}.ev-print-foot{margin-top:9mm;text-align:center;color:#a5aaa5;font-size:7pt}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}}`; }
  function brandHeader() { return `<header class="ev-print-brand"><img src="${new URL('assets/ev-logo.png',document.baseURI).href}" alt="EV logo"><div><h1>EZEE VISION CHAMPUA</h1><p>Opposite to Swagat Guest House Champua</p></div></header>`; }
  function pdfRowText(row,index) { return row; }
  function pdfAscii(value) { return String(value??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[–—]/g,'-').replace(/[’‘]/g,"'").replace(/[^\x20-\x7E]/g,'').replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)'); }
  function pdfText(x,y,value,size=8,font='F1',color='0.13 0.17 0.14') { return `BT /${font} ${size} Tf ${color} rg 1 0 0 1 ${x} ${y} Tm (${pdfAscii(value)}) Tj ET\n`; }
  function concatBytes(parts) { const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let off=0;parts.forEach(p=>{out.set(p,off);off+=p.length;});return out; }
  async function buildPdf(record) {
    const response=await fetch(new URL('assets/ev-logo-print.jpg',document.baseURI)); if(!response.ok)throw new Error('Could not load EZEE VISION logo for PDF.');
    const logo=new Uint8Array(await response.arrayBuffer());
    const followups=followupEntries(record); const all=record.entries||[]; const counts=assignmentCounts(record);
    const chunks=followups.length?Array.from({length:Math.ceil(followups.length/24)},(_,i)=>followups.slice(i*24,(i+1)*24)):[[]];
    const enc=new TextEncoder(), objects=[]; objects[1]=enc.encode('<< /Type /Catalog /Pages 2 0 R >>'); objects[3]=enc.encode('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'); objects[4]=enc.encode('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
    objects[5]=concatBytes([enc.encode(`<< /Type /XObject /Subtype /Image /Width 320 /Height 320 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logo.length} >>\nstream\n`),logo,enc.encode('\nendstream')]);
    const pageIds=[]; let next=6;
    chunks.forEach((chunk,pageIndex)=>{
      let stream='1 1 1 rg 0 0 595 842 re f\nq 42 0 0 42 45 770 cm /Logo Do Q\n';
      stream+=pdfText(98,793,'EZEE VISION CHAMPUA',16,'F2','0.09 0.28 0.19'); stream+=pdfText(98,776,'Opposite to Swagat Guest House Champua',8);
      stream+='0.82 0.86 0.82 RG 0.8 w 42 755 m 553 755 l S\n'; stream+=pdfText(95,728,'HOMEWORK FOLLOW-UP REPORT',14,'F2','0.09 0.28 0.19');
      stream+=pdfText(52,708,`CLASS ${record.classNumber} | ${String(record.batch).toUpperCase()} BATCH | ${record.subject}`,9,'F2');
      stream+=pdfText(52,692,`Topic: ${record.topic}`,8); stream+=pdfText(52,678,`Given: ${record.givenDate}  Due: ${record.dueDate}  Checked: ${record.checkedDate||todayKey()}`,8); if(record.description)stream+=pdfText(52,664,`Instructions: ${String(record.description).slice(0,92)}`,7);
      const statLabels=[['Assigned',all.length],['Submitted',counts.Submitted],['Not Done',counts['Not Done']],['Incomplete',counts.Incomplete],['Excused',counts.Excused]];
      statLabels.forEach((item,i)=>{const x=42+i*103;stream+=`0.96 0.98 0.96 rg ${x} 628 96 34 re f 0.78 0.82 0.78 RG 0.6 w ${x} 628 96 34 re S\n`;stream+=pdfText(x+6,647,item[0],6.5,'F1');stream+=pdfText(x+6,633,item[1],11,'F2',i===2?'0.70 0.13 0.12':i===3?'0.55 0.36 0.04':i===4?'0.37 0.27 0.56':'0.09 0.28 0.19');});
      const cols=[42,75,142,323,410,553], hy=588; stream+=`0.92 0.95 0.92 rg 42 ${hy} 511 22 re f 0.63 0.69 0.64 RG 0.65 w 42 ${hy} 511 22 re S\n`;
      ['Sl.','Student ID','Student Name','Status','Remark'].forEach((h,i)=>{stream+=pdfText(cols[i]+5,hy+7,h,7.5,'F2');if(i>0)stream+=`${cols[i]} ${hy} m ${cols[i]} ${hy+22} l S\n`;});
      if(!chunk.length){stream+='0.72 0.76 0.72 RG 0.65 w 42 548 511 30 re S\n';stream+=pdfText(175,560,'No pending follow-up students.',9,'F1','0.35 0.40 0.36');}
      chunk.forEach((e,i)=>{const y=566-i*20;stream+=`0.70 0.74 0.70 RG 0.55 w 42 ${y} 511 20 re S\n`;for(let c=1;c<cols.length-1;c++)stream+=`${cols[c]} ${y} m ${cols[c]} ${y+20} l S\n`;const statusColor=e.status==='Not Done'?'0.70 0.13 0.12':e.status==='Incomplete'?'0.55 0.36 0.04':'0.37 0.27 0.56';stream+=pdfText(cols[0]+5,y+6,i+1+pageIndex*24,7.5);stream+=pdfText(cols[1]+5,y+6,e.studentId,7.5);stream+=pdfText(cols[2]+5,y+6,String(e.name).slice(0,30),7.5);stream+=pdfText(cols[3]+5,y+6,e.status,7.5,'F2',statusColor);stream+=pdfText(cols[4]+5,y+6,String(e.remark||'').slice(0,26),7);});
      stream+=pdfText(160,27,'This is an auto generated Print Designed By Shahid Sir',6.5,'F1','0.66 0.68 0.66');
      const pageId=next++,contentId=next++;pageIds.push(pageId);objects[pageId]=enc.encode(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << /Logo 5 0 R >> >> /Contents ${contentId} 0 R >>`);const bytes=enc.encode(stream);objects[contentId]=concatBytes([enc.encode(`<< /Length ${bytes.length} >>\nstream\n`),bytes,enc.encode('\nendstream')]);
    });
    objects[2]=enc.encode(`<< /Type /Pages /Kids [${pageIds.map(id=>`${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`);
    const parts=[enc.encode('%PDF-1.4\n')],offsets=[0];let offset=parts[0].length;
    for(let id=1;id<objects.length;id++){if(!objects[id])continue;const obj=concatBytes([enc.encode(`${id} 0 obj\n`),objects[id],enc.encode('\nendobj\n')]);offsets[id]=offset;parts.push(obj);offset+=obj.length;}
    const xref=offset;let table=`xref\n0 ${objects.length}\n0000000000 65535 f \n`;for(let id=1;id<objects.length;id++)table+=`${String(offsets[id]||0).padStart(10,'0')} 00000 n \n`;table+=`trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;parts.push(enc.encode(table));return new Blob([concatBytes(parts)],{type:'application/pdf'});
  }
  function base64(bytes) { let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,Math.min(i+0x8000,bytes.length)));return btoa(binary); }
  async function outputPdf(id,mode) {
    const record=state.assignments.find(a=>a.id===id); if(!record)return;
    try {
      const blob=await buildPdf(record); const fileName=`ezee-vision-homework-class-${record.classNumber}-${record.batch.toLowerCase()}-${record.givenDate}.pdf`;
      if(mode==='print') {
        if(window.AndroidBridge?.printPdf){window.AndroidBridge.printPdf(fileName,base64(new Uint8Array(await blob.arrayBuffer())));notify('Opening A4 homework PDF print preview.');return;}
        const url=URL.createObjectURL(blob),w=window.open(url,'_blank');if(!w){URL.revokeObjectURL(url);notify('Allow pop-ups to print the homework PDF.',true);return;}window.setTimeout(()=>URL.revokeObjectURL(url),60000);return;
      }
      if(window.AndroidBridge?.sharePdf){window.AndroidBridge.sharePdf(fileName,base64(new Uint8Array(await blob.arrayBuffer())));notify('Choose WhatsApp and select the correct class group.');return;}
      const file=new File([blob],fileName,{type:'application/pdf'});if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Homework Follow-up Report'});return;}
      const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=fileName;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);notify('PDF downloaded. Attach it in WhatsApp as a Document.');
    } catch(error){notify(error.message||'Could not prepare the homework PDF.',true);}
  }
  async function remove(id) {
    const record=state.assignments.find(a=>a.id===id); if(!record)return;
    const yes=await window.EVAppConfirm?.ask?.('Delete Homework Assignment?',`Permanently delete “${record.subject} — ${record.topic}” for Class ${record.classNumber} · ${record.batch} Batch? This removes only this homework assignment and its student checks. Student register and attendance history remain untouched.`, 'Delete Homework');
    if(yes!==true)return;
    try{await window.EVCloud.deleteHomeworkAssignment(id,record.updatedAtClient||'');notify('Homework assignment deleted. Attendance data remains unchanged.');}
    catch(error){notify(error.message||'Could not delete homework.',true);}
  }
  els.classSelect?.addEventListener('change',()=>{syncHomeworkBatchOptions(els.batchSelect?.value||'Evening');contextChanged();});
  els.batchSelect?.addEventListener('change',contextChanged);
  els.newButton?.addEventListener('click',openNew); els.cancelButton?.addEventListener('click',()=>showEditor(false)); els.saveButton?.addEventListener('click',save);
  els.month?.addEventListener('change',()=>{state.month=els.month.value||monthKey();render();}); els.subjectFilter?.addEventListener('input',render);
  els.assignments?.addEventListener('click',event=>{const b=event.target.closest('button');if(!b)return; if(b.dataset.homeworkEdit)openEdit(b.dataset.homeworkEdit); if(b.dataset.homeworkPrint)outputPdf(b.dataset.homeworkPrint,'print'); if(b.dataset.homeworkShare)outputPdf(b.dataset.homeworkShare,'share'); if(b.dataset.homeworkDelete)remove(b.dataset.homeworkDelete);});
  window.addEventListener('ezee:auth-state',event=>setAuth(event.detail?.user||null,Boolean(event.detail?.attendanceAuthorized)));
  window.addEventListener('ezee:cloud-ready',()=>{if(window.EVCloud?.user)setAuth(window.EVCloud.user,Boolean(window.EVCloud.attendanceAuthorized));});
  window.EVHomework=Object.freeze({setAuth,contextChanged,render});
  if(els.month)els.month.value=state.month;
  if(els.classSelect)els.classSelect.value='4'; syncHomeworkBatchOptions('Evening');
  state.classNumber=els.classSelect?.value||'4';state.batch=els.batchSelect?.value||'Evening';
  renderAccessState();
})();
