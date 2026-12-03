(() => {
  "use strict";
  const STORE = "descomplicaGabarito.v1";
  const $ = (id) => document.getElementById(id);
  let db = load();
  let toastTimer;

  function load(){ try{return JSON.parse(localStorage.getItem(STORE)) || {assessments:[]};}catch(e){return {assessments:[]};} }
  function save(){ localStorage.setItem(STORE, JSON.stringify(db)); renderAll(); }
  function uid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,8); }
  function esc(s){return String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function notify(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600);}
  function assessment(id){return db.assessments.find(a=>a.id===id);}
  function answersOptions(selected=""){return `<option value="">—</option>`+"ABCDE".split("").map(x=>`<option ${selected===x?"selected":""} value="${x}">${x}</option>`).join("");}

  function showView(name){
    document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));
    document.querySelectorAll(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
    if(name==="students") renderStudentArea();
    if(name==="results") renderResultsArea();
    window.scrollTo({top:0,behavior:"smooth"});
  }
  document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
  document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.go)));

  function renderKeyGrid(){
    const n=Math.max(1,Math.min(100,Number($("questionCount").value)||1));
    $("questionCounter").textContent=n+" questão"+(n===1?"":"ões");
    $("answerKeyGrid").innerHTML=Array.from({length:n},(_,i)=>`<div class="key-item"><b>QUESTÃO ${i+1}</b><select required data-key="${i}">${answersOptions()}</select></div>`).join("");
  }
  $("questionCount").addEventListener("input",renderKeyGrid);
  $("assessmentForm").addEventListener("reset",()=>setTimeout(renderKeyGrid,0));
  renderKeyGrid();

  $("assessmentForm").addEventListener("submit",e=>{
    e.preventDefault();
    const count=Number($("questionCount").value);
    const key=[...document.querySelectorAll("[data-key]")].map(x=>x.value);
    if(key.length!==count || key.some(x=>!x)){notify("Informe a alternativa correta de todas as questões.");return;}
    const a={id:uid(),name:$("assessmentName").value.trim(),teacher:$("teacher").value.trim(),school:$("school").value.trim(),subject:$("subject").value.trim(),grade:$("grade").value.trim(),className:$("className").value.trim(),date:$("assessmentDate").value,key,students:[],createdAt:new Date().toISOString()};
    db.assessments.unshift(a);save();$("assessmentForm").reset();$("questionCount").value=10;renderKeyGrid();notify("Avaliação criada com sucesso!");showView("students");$("studentAssessmentSelect").value=a.id;renderStudentArea();
  });

  function fillSelect(select,placeholder){
    const current=select.value;
    select.innerHTML=`<option value="">${placeholder}</option>`+db.assessments.map(a=>`<option value="${a.id}">${esc(a.name)} — ${esc(a.className)}</option>`).join("");
    if(assessment(current))select.value=current;
  }
  function renderDashboard(){
    const all=db.assessments.flatMap(a=>a.students.map(s=>gradeStudent(a,s)));
    $("statAssessments").textContent=db.assessments.length;
    $("statStudents").textContent=db.assessments.reduce((n,a)=>n+a.students.length,0);
    $("statAverage").textContent=all.length?(all.reduce((n,x)=>n+x.score,0)/all.length).toFixed(1).replace(".",","):"—";
    $("assessmentList").innerHTML=db.assessments.length?db.assessments.map(a=>`<article class="assessment-card"><h3>${esc(a.name)}</h3><div class="assessment-meta">${esc(a.school)}<br>${esc(a.subject)} · ${esc(a.grade)} · ${esc(a.className)}<br>${a.key.length} questões · ${a.students.length} aluno(s)</div><div class="card-actions"><button class="primary" data-students="${a.id}">Lançar respostas</button><button class="secondary" data-results="${a.id}">Ver resultados</button><button class="danger" data-delete="${a.id}">Excluir</button></div></article>`).join(""):`<div class="empty-state">Você ainda não criou avaliações.<br>Comece clicando em <b>Criar avaliação</b>.</div>`;
    $("assessmentList").querySelectorAll("[data-students]").forEach(b=>b.onclick=()=>{showView("students");$("studentAssessmentSelect").value=b.dataset.students;renderStudentArea();});
    $("assessmentList").querySelectorAll("[data-results]").forEach(b=>b.onclick=()=>{showView("results");$("resultsAssessmentSelect").value=b.dataset.results;renderResultsArea();});
    $("assessmentList").querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{const a=assessment(b.dataset.delete);if(confirm(`Excluir "${a.name}" e todos os seus registros?`)){db.assessments=db.assessments.filter(x=>x.id!==a.id);save();notify("Avaliação excluída.");}});
  }
  function gradeStudent(a,s){
    const correct=s.answers.reduce((n,x,i)=>n+(x===a.key[i]?1:0),0);
    const total=a.key.length;const score=total?correct/total*10:0;
    return {correct,wrong:total-correct,score};
  }
  function renderStudentArea(){
    fillSelect($("studentAssessmentSelect"),"Selecione uma avaliação");
    const a=assessment($("studentAssessmentSelect").value),area=$("studentEntryArea");
    if(!a){area.className="empty-state";area.textContent="Crie ou selecione uma avaliação para começar.";return;}
    area.className="";
    area.innerHTML=`<div class="entry-head"><div><b>${esc(a.name)}</b><p class="muted">${esc(a.grade)} · ${esc(a.className)} · ${a.key.length} questões</p></div><button id="newStudentBtn" class="primary">＋ Adicionar aluno</button></div><div id="studentFormHost"></div><div class="section-heading compact"><div><h2>Alunos cadastrados (${a.students.length})</h2><p class="muted">Você pode editar ou remover os registros.</p></div></div><div id="studentTableHost"></div>`;
    $("newStudentBtn").onclick=()=>studentForm(a);
    renderStudentTable(a);
  }
  function studentForm(a,student=null){
    const host=$("studentFormHost");
    host.innerHTML=`<form id="studentForm" class="student-form"><h3>${student?"Editar aluno":"Cadastrar aluno"}</h3><label>Nome completo do aluno<input id="studentName" required value="${esc(student?.name||"")}" placeholder="Digite o nome do estudante"></label><div class="answer-grid">${a.key.map((_,i)=>`<div class="answer-item"><label>Questão ${i+1}<select data-student-answer="${i}">${answersOptions(student?.answers?.[i]||"")}</select></label></div>`).join("")}</div><div class="form-actions"><button type="button" id="cancelStudent" class="secondary">Cancelar</button><button class="primary" type="submit">${student?"Salvar alterações":"Salvar aluno"}</button></div></form>`;
    $("cancelStudent").onclick=()=>host.innerHTML="";
    $("studentForm").onsubmit=e=>{e.preventDefault();const name=$("studentName").value.trim();const answers=[...document.querySelectorAll("[data-student-answer]")].map(x=>x.value);if(!name){notify("Informe o nome do aluno.");return;}if(answers.some(x=>!x)){notify("Preencha a resposta de todas as questões. Use — se o aluno deixou em branco.");return;}
      if(student){student.name=name;student.answers=answers;}else{a.students.push({id:uid(),name,answers});}
      save();renderStudentArea();notify("Registro do aluno salvo.");
    };
  }
  function renderStudentTable(a){
    const host=$("studentTableHost");
    if(!a.students.length){host.innerHTML='<div class="empty-state">Nenhum aluno cadastrado nesta avaliação.</div>';return;}
    host.innerHTML=`<div class="table-wrap"><table><thead><tr><th>ALUNO</th><th>ACERTOS</th><th>NOTA</th><th>AÇÕES</th></tr></thead><tbody>${a.students.map(s=>{const g=gradeStudent(a,s);return `<tr><td><b>${esc(s.name)}</b></td><td>${g.correct}/${a.key.length}</td><td class="score">${g.score.toFixed(1).replace(".",",")}</td><td><button class="secondary" data-edit="${s.id}">Editar</button> <button class="danger" data-remove="${s.id}">Excluir</button></td></tr>`;}).join("")}</tbody></table></div>`;
    host.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>studentForm(a,a.students.find(s=>s.id===b.dataset.edit)));
    host.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{if(confirm("Remover este aluno da avaliação?")){a.students=a.students.filter(s=>s.id!==b.dataset.remove);save();renderStudentArea();}});
  }
  $("studentAssessmentSelect").addEventListener("change",renderStudentArea);
  $("resultsAssessmentSelect").addEventListener("change",renderResultsArea);

  function renderResultsArea(){
    fillSelect($("resultsAssessmentSelect"),"Selecione uma avaliação");
    const a=assessment($("resultsAssessmentSelect").value),area=$("resultsArea");
    if(!a){area.className="empty-state";area.textContent="Selecione uma avaliação para visualizar os resultados.";return;}
    area.className="";
    const graded=a.students.map(s=>({s,...gradeStudent(a,s)}));
    const avg=graded.length?graded.reduce((n,x)=>n+x.score,0)/graded.length:0;
    const highest=graded.length?Math.max(...graded.map(x=>x.score)):0;
    area.innerHTML=`<div class="section-heading"><div><h2>${esc(a.name)}</h2><p class="muted">${esc(a.school)} · ${esc(a.subject)} · ${esc(a.grade)} · ${esc(a.className)}</p></div><div class="card-actions"><button id="pdfBtn" class="primary">Imprimir / salvar PDF</button><button id="csvBtn" class="secondary">Exportar CSV</button></div></div><div class="result-summary"><div class="mini-stat"><small>ALUNOS</small><strong>${graded.length}</strong></div><div class="mini-stat"><small>MÉDIA DA TURMA</small><strong>${graded.length?avg.toFixed(1).replace(".",","):"—"}</strong></div><div class="mini-stat"><small>MAIOR NOTA</small><strong>${graded.length?highest.toFixed(1).replace(".",","):"—"}</strong></div></div><div class="table-wrap"><table id="resultTable"><thead><tr><th>ALUNO</th><th>ACERTOS</th><th>ERROS</th><th>APROVEITAMENTO</th><th>NOTA (0–10)</th></tr></thead><tbody>${graded.map(x=>`<tr><td>${esc(x.s.name)}</td><td>${x.correct}</td><td>${x.wrong}</td><td>${(x.correct/a.key.length*100).toFixed(0)}%</td><td class="score">${x.score.toFixed(1).replace(".",",")}</td></tr>`).join("")||'<tr><td colspan="5">Ainda não há alunos cadastrados.</td></tr>'}</tbody></table></div><p class="muted" style="margin-top:14px">Cálculo: (número de acertos ÷ ${a.key.length}) × 10. Cada questão tem o mesmo peso.</p>`;
    $("pdfBtn").onclick=()=>printReport(a,graded,avg);
    $("csvBtn").onclick=()=>exportCSV(a,graded);
  }
  function printReport(a,graded,avg){
    const rows=graded.map(x=>`<tr><td>${esc(x.s.name)}</td><td>${x.correct}</td><td>${x.wrong}</td><td>${(x.correct/a.key.length*100).toFixed(0)}%</td><td>${x.score.toFixed(1).replace(".",",")}</td></tr>`).join("");
    const w=window.open("","_blank");if(!w){notify("Permita pop-ups para gerar o PDF.");return;}
    w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Relatório - ${esc(a.name)}</title><style>body{font:12px Arial;color:#17243a;padding:28px}h1{font-size:21px;color:#173b70;margin-bottom:4px}.muted{color:#64748b;line-height:1.7}.summary{margin:20px 0;padding:12px;background:#f1f5f9}table{width:100%;border-collapse:collapse;margin-top:18px}th,td{border:1px solid #dce3ed;padding:9px;text-align:left}th{background:#edf3ff}footer{margin-top:28px;color:#64748b;font-size:10px}@media print{button{display:none}}</style></head><body><h1>DESCOMPLICA GABARITO</h1><b>${esc(a.name)}</b><p class="muted">${esc(a.school)}<br>Professor: ${esc(a.teacher||"—")} · Disciplina: ${esc(a.subject)}<br>Série: ${esc(a.grade)} · Turma: ${esc(a.className)} · Data: ${esc(a.date||"—")}</p><div class="summary">Alunos: ${graded.length} &nbsp; | &nbsp; Média da turma: ${graded.length?avg.toFixed(1).replace(".",","):"—"} &nbsp; | &nbsp; Questões: ${a.key.length}</div><table><thead><tr><th>Aluno</th><th>Acertos</th><th>Erros</th><th>Aproveitamento</th><th>Nota</th></tr></thead><tbody>${rows}</tbody></table><footer>Relatório gerado pelo Descomplica Gabarito · Professor Everton Dias</footer><script>window.onload=()=>window.print()<\/script></body></html>`);
    w.document.close();
  }
  function exportCSV(a,graded){
    const lines=[["Aluno","Acertos","Erros","Aproveitamento (%)","Nota"],...graded.map(x=>[x.s.name,x.correct,x.wrong,(x.correct/a.key.length*100).toFixed(1),x.score.toFixed(1)])];
    const csv="\uFEFF"+lines.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(";")).join("\r\n");
    download(csv,`resultados-${safeName(a.name)}.csv`,"text/csv;charset=utf-8");
  }
  function safeName(s){return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"avaliacao";}
  function download(content,name,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download=name;link.click();URL.revokeObjectURL(url);}
  $("backupBtn").onclick=()=>download(JSON.stringify(db,null,2),`backup-descomplica-gabarito-${new Date().toISOString().slice(0,10)}.json`,"application/json");
  $("restoreInput").addEventListener("change",e=>{const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(reader.result);if(!data||!Array.isArray(data.assessments))throw Error();if(confirm("Restaurar este backup? Os dados atuais serão substituídos.")){db=data;save();notify("Backup restaurado.");}}catch(err){notify("Arquivo de backup inválido.");}e.target.value="";};reader.readAsText(file);});
  function renderAll(){renderDashboard();fillSelect($("studentAssessmentSelect"),"Selecione uma avaliação");fillSelect($("resultsAssessmentSelect"),"Selecione uma avaliação");}
  renderAll();
})();