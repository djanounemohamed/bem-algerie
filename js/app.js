const yearSelect=document.getElementById("yearSelect");
const subjectSelect=document.getElementById("subjectSelect");
const searchInput=document.getElementById("searchInput");
const examGrid=document.getElementById("examGrid");
const statusBox=document.getElementById("status");

const years=Array.from({length:27},(_,i)=>2026-i);
let subjects=[];
let allExams=[];
const fileStatusCache=new Map();

async function localFileExists(url){
  if(!url || url==="#" || /^https?:\/\//i.test(url)) return false;
  if(fileStatusCache.has(url)) return fileStatusCache.get(url);

  try{
    const response=await fetch(url,{method:"HEAD",cache:"no-store"});
    const ok=response.ok;
    fileStatusCache.set(url,ok);
    return ok;
  }catch(e){
    fileStatusCache.set(url,false);
    return false;
  }
}

async function loadData(){
  try{
    const subjectRes=await fetch("data/subjects.json",{cache:"no-store"});
    subjects=await subjectRes.json();

    const results=await Promise.all(
      years.map(async year=>{
        const response=await fetch(`data/${year}.json`,{cache:"no-store"});
        if(!response.ok)return [];
        const data=await response.json();
        return data.exams||[];
      })
    );

    allExams=results.flat();
    fillFilters();
    await renderExams();
  }catch(error){
    console.error(error);
    statusBox.textContent="تعذر تحميل البيانات. تأكد من تشغيل START_SERVER.bat";
  }
}

function fillFilters(){
  years.forEach(year=>{
    const option=document.createElement("option");
    option.value=year;
    option.textContent=year;
    yearSelect.appendChild(option);
  });

  subjects.forEach(subject=>{
    const option=document.createElement("option");
    option.value=subject.code;
    option.textContent=subject.name;
    subjectSelect.appendChild(option);
  });
}

function sourceButton(item){
  const sameSource = item.source_exam &&
                     item.source_correction &&
                     item.source_exam === item.source_correction;

  if(sameSource){
    const label = item.source_mode === "combined-year-pdf"
      ? "🌐 فتح الملف المجمع للسنة"
      : "🌐 فتح الموضوع والتصحيح من المصدر";
    return `<a class="btn btn-source" href="${item.source_exam}" target="_blank" rel="noopener">${label}</a>`;
  }

  let html="";
  if(item.source_exam){
    html += `<a class="btn btn-exam" href="${item.source_exam}" target="_blank" rel="noopener">🌐 الموضوع من المصدر</a>`;
  }
  if(item.source_correction){
    html += `<a class="btn btn-correction" href="${item.source_correction}" target="_blank" rel="noopener">🌐 التصحيح من المصدر</a>`;
  }
  return html;
}

async function renderExams(){
  const selectedYear=yearSelect.value;
  const selectedSubject=subjectSelect.value;
  const query=searchInput.value.trim().toLowerCase();

  const filtered=allExams.filter(item=>{
    const subject=subjects.find(s=>s.code===item.subject);
    const subjectName=subject?subject.name:item.subject;
    const matchesYear=!selectedYear||String(item.year)===selectedYear;
    const matchesSubject=!selectedSubject||item.subject===selectedSubject;
    const haystack=`${item.year} ${subjectName} ${item.title||""}`.toLowerCase();
    return matchesYear&&matchesSubject&&(!query||haystack.includes(query));
  });

  examGrid.innerHTML="";
  if(!filtered.length){
    statusBox.textContent="لا توجد نتائج مطابقة.";
    return;
  }

  statusBox.textContent=`جاري التحقق من ${filtered.length} سجل...`;
  let localRecords=0;
  let sourceRecords=0;

  for(const item of filtered){
    const subject=subjects.find(s=>s.code===item.subject);
    const subjectName=subject?subject.name:item.subject;

    const [hasLocalExam,hasLocalCorrection]=await Promise.all([
      localFileExists(item.exam),
      localFileExists(item.correction)
    ]);

    if(hasLocalExam||hasLocalCorrection) localRecords++;
    if(item.source_exam||item.source_correction) sourceRecords++;

    let actions="";

    if(hasLocalExam){
      actions += `<a class="btn btn-exam" href="${item.exam}" target="_blank" rel="noopener">📄 عرض الموضوع المحلي</a>`;
    }

    if(hasLocalCorrection){
      actions += `<a class="btn btn-correction" href="${item.correction}" target="_blank" rel="noopener">✅ التصحيح المحلي</a>`;
    }

    if(!hasLocalExam || !hasLocalCorrection){
      actions += sourceButton(item);
    }

    if(!actions){
      actions=`<span class="btn btn-unavailable">⛔ غير متوفر</span>`;
    }

    const sourceNote = item.source_mode === "combined-year-pdf"
      ? `<div class="source-note">ℹ️ السنوات القديمة: الملف المتاح مجمع للسنة.</div>`
      : "";

    const card=document.createElement("article");
    card.className="exam-card";
    card.innerHTML=`
      <h3>${subjectName}</h3>
      <div class="exam-meta">
        السنة: ${item.year}<br>
        ${item.title||"موضوع امتحان BEM"}
      </div>
      ${sourceNote}
      <div class="actions">${actions}</div>`;
    examGrid.appendChild(card);
  }

  statusBox.textContent=
    `عدد السجلات: ${filtered.length} — ملفات محلية: ${localRecords} — مرتبطة بالمصدر: ${sourceRecords}`;
}

yearSelect.addEventListener("change",()=>renderExams());
subjectSelect.addEventListener("change",()=>renderExams());
searchInput.addEventListener("input",()=>renderExams());

loadData();
