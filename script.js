const menuToggle=document.getElementById("menuToggle");
const nav=document.getElementById("nav");
menuToggle?.addEventListener("click",()=>nav.classList.toggle("open"));
nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));

const dialog=document.getElementById("certificateDialog");
const openBtn=document.getElementById("openCertificateForm");
const closeBtn=document.getElementById("closeCertificateForm");
const form=document.getElementById("certificateForm");
const grid=document.getElementById("certificateGrid");
const count=document.getElementById("certificateCount");
const STORAGE_KEY="mennaPortfolioCertificatesV1";

function loadCertificates(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]")}catch{return []}}
function updateCount(){const n=grid.querySelectorAll(".certificate-card").length;count.textContent=`${n} ${n===1?"item":"items"} listed`}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]))}
function renderSavedCertificates(){
  loadCertificates().forEach(cert=>{
    const card=document.createElement("article");card.className="certificate-card";
    const visual=cert.image?`<img class="certificate-image" src="${cert.image}" alt="${escapeHTML(cert.title)} certificate">`:`<div class="certificate-placeholder"><span class="cert-seal">✧</span><span class="cert-overline">CERTIFICATE / ACHIEVEMENT</span><strong>${escapeHTML(cert.title)}</strong><span class="cert-institute">${escapeHTML(cert.organization||"")}</span><span class="cert-foot">${escapeHTML(cert.date||"")}</span></div>`;
    card.innerHTML=`${visual}<div class="certificate-info"><span class="certificate-category">ADDED BY YOU</span><h3>${escapeHTML(cert.title)}</h3><p>${escapeHTML([cert.organization,cert.date].filter(Boolean).join(" · "))}</p>${cert.description?`<p>${escapeHTML(cert.description)}</p>`:""}</div>`;
    grid.appendChild(card);
  });
  updateCount();
}
openBtn.addEventListener("click",()=>dialog.showModal());
closeBtn.addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
form.addEventListener("submit",async e=>{
  e.preventDefault();
  const data=new FormData(form);
  const file=data.get("image");
  let image="";
  if(file&&file.size){
    if(!file.type.startsWith("image/")){alert("Please choose an image file.");return}
    if(file.size>1_500_000){alert("Please choose an image smaller than 1.5 MB so it can be saved in this browser.");return}
    image=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});
  }
  const cert={title:data.get("title").trim(),organization:data.get("organization").trim(),date:data.get("date").trim(),description:data.get("description").trim(),image};
  const all=loadCertificates();all.push(cert);
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(all))}
  catch{alert("This browser could not save the certificate image. Try a smaller image.");return}
  const card=document.createElement("article");card.className="certificate-card";
  const visual=image?`<img class="certificate-image" src="${image}" alt="${escapeHTML(cert.title)} certificate">`:`<div class="certificate-placeholder"><span class="cert-seal">✧</span><span class="cert-overline">CERTIFICATE / ACHIEVEMENT</span><strong>${escapeHTML(cert.title)}</strong><span class="cert-institute">${escapeHTML(cert.organization)}</span><span class="cert-foot">${escapeHTML(cert.date)}</span></div>`;
  card.innerHTML=`${visual}<div class="certificate-info"><span class="certificate-category">ADDED BY YOU</span><h3>${escapeHTML(cert.title)}</h3><p>${escapeHTML([cert.organization,cert.date].filter(Boolean).join(" · "))}</p>${cert.description?`<p>${escapeHTML(cert.description)}</p>`:""}</div>`;
  grid.appendChild(card);updateCount();form.reset();dialog.close();
});
renderSavedCertificates();