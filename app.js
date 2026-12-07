const DB_KEY = "jelantahku-v2-database";
const AUTH_KEY = "jelantahku-v2-session";
const PRICE_PER_LITER = 6000;
const DEMO_PASSWORD = "jelantah123";

const DEMO_USERS = [
  { id:"admin", email:"admin@jelantahku.id", password:DEMO_PASSWORD, name:"Administrator JelantahKu", shortName:"Admin JelantahKu", role:"admin", partnerId:null, initials:"AD" },
  { id:"m1", email:"mitra@jelantahku.id", password:DEMO_PASSWORD, name:"Warung Berkah", shortName:"Warung Berkah", role:"mitra", partnerId:"m1", initials:"WB" },
  { id:"petugas", email:"petugas@jelantahku.id", password:DEMO_PASSWORD, name:"Rizky Pratama", shortName:"Rizky Pratama", role:"petugas", partnerId:null, initials:"RP" }
];

const initialDatabase = () => ({
  partners: [
    { id:"m1", name:"Warung Berkah", owner:"Ibu Siti", area:"Sukolilo, Surabaya", phone:"0812-0000-1001", status:"Aktif" },
    { id:"m2", name:"Kedai Nusa Rasa", owner:"Pak Andi", area:"Keputih, Surabaya", phone:"0812-0000-1002", status:"Aktif" },
    { id:"m3", name:"Ayam Goreng Lestari", owner:"Ibu Rina", area:"Gebang, Surabaya", phone:"0812-0000-1003", status:"Aktif" },
    { id:"m4", name:"Gorengan Pak Joko", owner:"Pak Joko", area:"Mulyorejo, Surabaya", phone:"0812-0000-1004", status:"Aktif" }
  ],
  devices: [
    { id:"JK-001", partnerId:"m1", volume:28, capacity:40, turbidity:"Sedang", battery:94, updatedAt:Date.now()-4*60000 },
    { id:"JK-002", partnerId:"m2", volume:16, capacity:40, turbidity:"Jernih", battery:88, updatedAt:Date.now()-9*60000 },
    { id:"JK-003", partnerId:"m3", volume:34, capacity:40, turbidity:"Keruh", battery:76, updatedAt:Date.now()-16*60000 }
  ],
  pickups: [
    { id:"JPK-2601", partnerId:"m1", date:"2026-12-09", time:"08.00–10.00 WIB", address:"Jl. Keputih Tegal, Sukolilo, Surabaya", estimate:28, actual:0, status:"Dijadwalkan", note:"Hubungi saat tiba", createdAt:Date.now()-86400000, transactionId:null },
    { id:"JPK-2602", partnerId:"m2", date:"2026-12-10", time:"10.00–12.00 WIB", address:"Jl. Arif Rahman Hakim, Keputih, Surabaya", estimate:22, actual:0, status:"Menunggu", note:"", createdAt:Date.now()-3600000, transactionId:null }
  ],
  transactions: [
    { id:"TRX-26001", partnerId:"m1", date:"2026-12-02", volume:12, price:6000, status:"Selesai", note:"Penjemputan rutin" },
    { id:"TRX-26002", partnerId:"m2", date:"2026-11-28", volume:18, price:6000, status:"Selesai", note:"Penjemputan klaster" },
    { id:"TRX-26003", partnerId:"m1", date:"2026-11-21", volume:16, price:6000, status:"Selesai", note:"Penjemputan rutin" },
    { id:"TRX-26004", partnerId:"m3", date:"2026-11-15", volume:24, price:6000, status:"Selesai", note:"Penjemputan klaster" },
    { id:"TRX-26005", partnerId:"m4", date:"2026-10-30", volume:14, price:6000, status:"Selesai", note:"Penjemputan rutin" }
  ]
});

let db = loadDatabase();
let currentUser = null;
let activePage = "dashboard";
let modalSubmit = null;
let toastTimer = null;

function loadDatabase() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    return raw ? JSON.parse(raw) : initialDatabase();
  } catch (e) {
    console.warn("Database demo tidak dapat dibaca, menggunakan data awal.", e);
    return initialDatabase();
  }
}
function saveDatabase() {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
}
function rupiah(value) {
  return new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(Number(value)||0);
}
function number(value) { return new Intl.NumberFormat("id-ID").format(Number(value)||0); }
function formatDate(value) {
  if (!value) return "-";
  const d = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat("id-ID",{day:"2-digit",month:"short",year:"numeric"}).format(d);
}
function dateToday() {
  const d = new Date();
  return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
}
function partnerName(id) {
  return db.partners.find(p=>p.id===id)?.name || "Mitra tidak ditemukan";
}
function statusClass(status) {
  return ({ "Selesai":"status-selesai","Menunggu":"status-menunggu","Dijadwalkan":"status-dijadwalkan","Dalam Perjalanan":"status-perjalanan","Dibatalkan":"status-dibatalkan" })[status] || "status-menunggu";
}
function statusBadge(status) {
  return `<span class="status-pill ${statusClass(status)}">${esc(status)}</span>`;
}
function showToast(message) {
  const el=document.getElementById("toast");
  el.textContent=message;el.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2800);
}
function setSession(user) {
  currentUser=user;
  localStorage.setItem(AUTH_KEY,JSON.stringify({id:user.id,email:user.email,role:user.role,partnerId:user.partnerId}));
  showApp();
}
function showLogin() {
  document.getElementById("loginScreen").classList.remove("hidden");
  document.getElementById("appShell").classList.add("hidden");
}
function showApp() {
  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");
  const name=currentUser.shortName || currentUser.name;
  ["sidebarUserName","topUserName"].forEach(id=>document.getElementById(id).textContent=name);
  ["sidebarAvatar","topAvatar"].forEach(id=>document.getElementById(id).textContent=currentUser.initials || "JK");
  const roleLabel={admin:"Administrator",mitra:"Mitra UMKM",petugas:"Petugas Penjemputan"}[currentUser.role];
  document.getElementById("sidebarUserRole").textContent=roleLabel;
  document.getElementById("topUserRole").textContent=roleLabel;
  document.querySelectorAll(".admin-only").forEach(el=>el.classList.toggle("hidden",currentUser.role!=="admin"));
  updatePickupNavCount();
  navigate("dashboard");
}
function logout() {
  localStorage.removeItem(AUTH_KEY);currentUser=null;showLogin();
  document.getElementById("loginPassword").value="";
  showToast("Anda telah keluar dari aplikasi.");
}
function tryRestoreSession() {
  try {
    const saved=JSON.parse(localStorage.getItem(AUTH_KEY)||"null");
    if (!saved) return false;
    const user=DEMO_USERS.find(u=>u.id===saved.id);
    if (!user) return false;
    currentUser=user;return true;
  } catch { return false; }
}
function updatePickupNavCount() {
  const count=db.pickups.filter(p=>!["Selesai","Dibatalkan"].includes(p.status) && (currentUser.role!=="mitra" || p.partnerId===currentUser.partnerId)).length;
  document.getElementById("pickupNavCount").textContent=count;
}
function navigate(page) {
  const allowed=["dashboard","monitoring","pickups","transactions","reports","partners","settings"];
  if (!allowed.includes(page)) page="dashboard";
  if (page==="partners" && currentUser.role!=="admin") page="dashboard";
  activePage=page;
  document.querySelectorAll(".nav-item[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  const labels={dashboard:"Ringkasan",monitoring:"Monitoring IoT",pickups:"Penjemputan",transactions:"Transaksi",reports:"Laporan dampak",partners:"Data mitra",settings:"Pengaturan"};
  document.getElementById("pageCrumb").textContent=labels[page];
  document.getElementById("sidebar").classList.remove("open");
  const renderers={dashboard:renderDashboard,monitoring:renderMonitoring,pickups:renderPickups,transactions:renderTransactions,reports:renderReports,partners:renderPartners,settings:renderSettings};
  document.getElementById("pageContent").innerHTML=renderers[page]();
  bindPageEvents();
}
function pageHeading(eyebrow,title,desc,action="") {
  return `<div class="page-heading"><div><span class="eyebrow">${eyebrow}</span><h1>${title}</h1><p>${desc}</p></div><div class="heading-actions">${action}</div></div>`;
}
function statCard(color,icon,label,value,sub) {
  return `<article class="stat-card ${color}"><div class="stat-head"><span class="stat-icon">${icon}</span><span class="stat-label">${label}</span></div><div class="stat-value">${value}</div><div class="stat-sub">${sub}</div></article>`;
}
function getVisibleTransactions() {
  return currentUser.role==="mitra" ? db.transactions.filter(t=>t.partnerId===currentUser.partnerId) : db.transactions;
}
function getVisiblePickups() {
  return currentUser.role==="mitra" ? db.pickups.filter(p=>p.partnerId===currentUser.partnerId) : db.pickups;
}
function chartData() {
  const months=[];
  const now=new Date();
  for(let i=5;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);months.push({key:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`,label:new Intl.DateTimeFormat("id-ID",{month:"short"}).format(d),volume:0,value:0});}
  const source=getVisibleTransactions();
  source.forEach(t=>{const key=t.date.slice(0,7);const item=months.find(m=>m.key===key);if(item){item.volume+=Number(t.volume);item.value+=Number(t.volume)*Number(t.price);}});
  return months;
}
function renderDashboard() {
  const tx=getVisibleTransactions(),picks=getVisiblePickups();
  const totalVolume=tx.reduce((s,t)=>s+Number(t.volume),0);
  const totalRevenue=tx.reduce((s,t)=>s+Number(t.volume)*Number(t.price),0);
  const activePicks=picks.filter(p=>!["Selesai","Dibatalkan"].includes(p.status)).length;
  const partnerCount=currentUser.role==="mitra"?1:db.partners.length;
  const months=chartData(),max=Math.max(1,...months.map(m=>m.volume));
  const chart=months.map(m=>`<div class="bar-column"><div class="bar-pair"><div class="bar primary" style="height:${Math.max(3,m.volume/max*100)}%"></div><div class="bar secondary" style="height:${Math.max(3,(m.volume*.65)/max*100)}%"></div></div><span class="bar-month">${esc(m.label)}</span></div>`).join("");
  const latest=tx.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);
  const latestRows=latest.map(t=>`<tr><td class="table-strong">${esc(t.id)}</td><td>${esc(partnerName(t.partnerId))}</td><td>${formatDate(t.date)}</td><td>${number(t.volume)} L</td><td class="money">${rupiah(t.volume*t.price)}</td><td>${statusBadge(t.status)}</td></tr>`).join("");
  const activities=picks.slice().sort((a,b)=>b.createdAt-a.createdAt).slice(0,4).map(p=>`<div class="activity-item"><span class="activity-icon">↗</span><span class="activity-copy"><b>${esc(partnerName(p.partnerId))}</b><small>${esc(p.id)} · ${formatDate(p.date)}</small></span>${statusBadge(p.status)}</div>`).join("") || `<div class="empty-state">Belum ada aktivitas penjemputan.</div>`;
  const welcome=currentUser.role==="mitra"?"Pantau minyak jelantah dan kelola penjemputan usaha Anda.":currentUser.role==="petugas"?"Pantau tugas penjemputan dan catat serah terima jelantah.":"Pantau aktivitas mitra, sensor, penjemputan, dan transaksi JelantahKu.";
  const action=currentUser.role==="mitra"||currentUser.role==="admin"?`<button class="btn btn-primary" id="dashboardAddPickup">＋ Buat penjemputan</button>`:`<button class="btn btn-primary" data-go="pickups">Lihat tugas →</button>`;
  return `${pageHeading("OVERVIEW · JELANTAHKU",`Selamat datang, ${esc(currentUser.shortName)}!`,welcome,action)}
    <section class="stats-grid">
      ${statCard("teal","◉","TOTAL JELANTAH TERKUMPUL",`${number(totalVolume)} <small style="font-size:10px;color:#8292a3">liter</small>`,"<span class='trend'>↗</span> Akumulasi transaksi tercatat")}
      ${statCard("coral","↗","NILAI TRANSAKSI",`<small style="font-size:12px;color:#8292a3">Rp</small>${number(totalRevenue)}`,"Total nilai pembelian jelantah")}
      ${statCard("blue","▦","PENJEMPUTAN AKTIF",number(activePicks),"Permintaan belum selesai")}
      ${statCard("violet","♧",currentUser.role==="mitra"?"STATUS KEANGGOTAAN":"MITRA TERDAFTAR",number(partnerCount),currentUser.role==="mitra"?"Mitra aktif JelantahKu":"Terdaftar dalam sistem demo")}
    </section>
    <section class="content-grid">
      <article class="panel"><div class="panel-head"><div><span class="eyebrow">PERFORMA PENGUMPULAN</span><h2>Volume jelantah terkumpul</h2><p>Rekap transaksi enam bulan terakhir</p></div><div class="chart-legend"><span><i class="legend-dot" style="background:#159b83"></i>Volume</span><span><i class="legend-dot" style="background:#f2b84b"></i>Target</span></div></div><div class="bar-chart">${chart}</div><div class="chart-caption"><span>Data berdasarkan transaksi tersimpan</span><span>Liter / bulan</span></div></article>
      <article class="panel"><div class="panel-head"><div><span class="eyebrow">AKTIVITAS TERBARU</span><h2>Status penjemputan</h2><p>Permintaan yang tercatat di sistem</p></div><button class="text-link" data-go="pickups">Lihat semua →</button></div><div class="activity-list">${activities}</div></article>
    </section>
    <section class="bottom-grid">
      <article class="panel"><div class="panel-head"><div><span class="eyebrow">DATA TERBARU</span><h2>Transaksi terakhir</h2><p>Ringkasan pencatatan pembelian minyak jelantah</p></div><button class="text-link" data-go="transactions">Semua transaksi →</button></div><div class="table-wrap"><table><thead><tr><th>ID TRANSAKSI</th><th>MITRA</th><th>TANGGAL</th><th>VOLUME</th><th>TOTAL</th><th>STATUS</th></tr></thead><tbody>${latestRows||`<tr><td colspan="6">Belum ada transaksi.</td></tr>`}</tbody></table></div><div class="table-note">Data demo dapat ditambah melalui menu Transaksi.</div></article>
      <article class="panel quick-card"><span class="eyebrow">ENERGI TERBARUKAN</span><h2>Dari jelantah menjadi nilai baru.</h2><p>Setiap liter jelantah yang dikumpulkan dapat ditelusuri dan disalurkan ke mitra pengolah.</p><div class="quick-metric"><div><b>${number(totalVolume/5)} L</b><small>Estimasi biodiesel</small></div><div><b>${number(totalVolume)} L</b><small>Jelantah tercatat</small></div></div><button class="btn" data-go="reports">Lihat laporan dampak →</button></article>
    </section>`;
}

function renderMonitoring() {
  let devices=db.devices;
  if(currentUser.role==="mitra") devices=devices.filter(d=>d.partnerId===currentUser.partnerId);
  const first=devices[0];
  const pct=first?Math.min(100,Math.round(first.volume/first.capacity*100)):0;
  const deviceRows=devices.map(d=>`<div class="device-row"><span class="device-symbol">◉</span><span class="device-row-main"><b>${esc(d.id)} · ${esc(partnerName(d.partnerId))}</b><small>Update ${new Intl.DateTimeFormat("id-ID",{hour:"2-digit",minute:"2-digit"}).format(new Date(d.updatedAt))} · Baterai ${d.battery}%</small></span><span class="device-level">${d.volume}/${d.capacity} L</span></div>`).join("");
  const history=devices.map(d=>`<div class="history-row"><span>${esc(d.id)}</span><span>${d.volume} liter</span><span>${esc(d.turbidity)}</span></div>`).join("");
  return `${pageHeading("INTERNET OF THINGS","Monitoring wadah pintar","Pantau volume, kapasitas, dan indikator kekeruhan wadah jelantah.",`<button class="btn btn-outline" id="simulateAllSensors">↻ Simulasikan sensor</button>`)}
    <section class="page-two-grid">
      <article class="panel sensor-card"><div class="panel-head"><div><span class="eyebrow">PERANGKAT TERPILIH</span><h2>${first?esc(first.id):"Tidak ada perangkat"}</h2><p>${first?esc(partnerName(first.partnerId)):"Belum ada perangkat untuk akun ini"}</p></div><span class="status-pill status-selesai">Online · Simulasi</span></div>
      ${first?`<div class="sensor-main"><div class="gauge-wrap"><div class="gauge" style="--pct:${pct}%"><div class="gauge-inner"><strong>${pct}%</strong><small>Kapasitas terisi</small></div></div><span class="gauge-caption">${first.volume} dari ${first.capacity} liter</span></div><div><div class="sensor-metrics"><div class="sensor-metric"><small>VOLUME SAAT INI</small><strong>${first.volume}<em>liter</em></strong></div><div class="sensor-metric"><small>KAPASITAS MAKSIMUM</small><strong>${first.capacity}<em>liter</em></strong></div><div class="sensor-metric"><small>INDIKATOR KEKERUHAN</small><strong style="font-size:14px">${esc(first.turbidity)}</strong><div class="quality-meter"><i class="good ${first.turbidity==="Jernih"?"active":""}"></i><i class="mid ${first.turbidity==="Sedang"?"active":""}"></i><i class="bad ${first.turbidity==="Keruh"?"active":""}"></i></div></div><div class="sensor-metric"><small>DAYA PERANGKAT</small><strong>${first.battery}<em>%</em></strong></div></div><div class="sensor-alert"><b>!</b><span>${pct>=80?"Wadah mendekati kapasitas penuh. Pertimbangkan untuk menjadwalkan penjemputan.":"Volume wadah masih di bawah batas rekomendasi penjemputan (80%)."} Indikator kekeruhan hanya simulasi dan bukan hasil uji laboratorium.</span></div></div></div>`:`<div class="empty-state">Belum ada data perangkat.</div>`}
      </article>
      <article class="panel"><div class="panel-head"><div><span class="eyebrow">DAFTAR PERANGKAT</span><h2>Wadah terhubung</h2><p>Daftar perangkat dalam sistem demo</p></div><span class="status-pill status-selesai">${devices.length} perangkat</span></div><div class="device-list">${deviceRows||`<div class="empty-state">Belum ada perangkat.</div>`}</div><div class="modal-hint">Pembacaan sensor pada versi ini adalah simulasi. Untuk data aktual, perangkat ESP32 dan sensor perlu dihubungkan melalui API/backend.</div></article>
    </section>
    <article class="panel" style="margin-top:15px"><div class="panel-head"><div><span class="eyebrow">RINGKASAN SENSOR</span><h2>Status pembacaan terakhir</h2><p>Snapshot pembacaan seluruh wadah yang dapat diakses</p></div><button class="text-link" id="simulateAllSensors2">Perbarui data ↻</button></div><div class="sensor-history"><div class="history-row header"><span>ID PERANGKAT</span><span>VOLUME</span><span>KEKERUHAN</span></div>${history||""}</div></article>`;
}

function renderPickups() {
  const pickups=getVisiblePickups().slice().sort((a,b)=>a.date.localeCompare(b.date));
  const canManage=["admin","petugas"].includes(currentUser.role);
  const cards=pickups.map(p=>`<article class="pickup-record"><div><h3>${esc(p.id)} · ${esc(partnerName(p.partnerId))}</h3>${statusBadge(p.status)}<div class="pickup-meta"><span>▦ ${formatDate(p.date)}</span><span>◷ ${esc(p.time)}</span><span>◉ ${esc(p.address)}</span><span>♧ ${p.estimate} liter (estimasi)</span></div>${p.note?`<div class="table-note">Catatan: ${esc(p.note)}</div>`:""}</div><div class="pickup-actions">${canManage?`<select class="pickup-status-control" data-pickup-status="${esc(p.id)}" aria-label="Ubah status penjemputan">${["Menunggu","Dijadwalkan","Dalam Perjalanan","Selesai","Dibatalkan"].map(s=>`<option ${p.status===s?"selected":""}>${s}</option>`).join("")}</select>`:`<span class="status-pill ${statusClass(p.status)}">${esc(p.status)}</span>`}</div></article>`).join("");
  const action=currentUser.role==="mitra"||currentUser.role==="admin"?`<button class="btn btn-primary" id="addPickupButton">＋ Buat penjemputan</button>`:"";
  return `${pageHeading("LOGISTIK & OPERASIONAL","Manajemen penjemputan","Kelola permintaan jemput, jadwal, alamat mitra, dan status pengambilan.",action)}
    <section class="stats-grid">
      ${statCard("amber","◷","MENUNGGU",number(pickups.filter(p=>p.status==="Menunggu").length),"Perlu dikonfirmasi")}
      ${statCard("blue","▦","DIJADWALKAN",number(pickups.filter(p=>p.status==="Dijadwalkan").length),"Siap untuk dijemput")}
      ${statCard("coral","↗","DALAM PERJALANAN",number(pickups.filter(p=>p.status==="Dalam Perjalanan").length),"Petugas menuju lokasi")}
      ${statCard("teal","✓","SELESAI",number(pickups.filter(p=>p.status==="Selesai").length),"Pengambilan selesai")}
    </section>
    <article class="panel"><div class="panel-head"><div><span class="eyebrow">DAFTAR PERMINTAAN</span><h2>Jadwal penjemputan</h2><p>${canManage?"Perbarui status sesuai proses operasional.":"Pantau status permintaan penjemputan usaha Anda."}</p></div></div><div class="filter-row"><div class="search-box"><span>⌕</span><input id="pickupSearch" placeholder="Cari ID, nama mitra, atau alamat..."></div><select id="pickupFilter" class="filter-select"><option value="">Semua status</option><option>Menunggu</option><option>Dijadwalkan</option><option>Dalam Perjalanan</option><option>Selesai</option><option>Dibatalkan</option></select></div><div class="pickup-card-list" id="pickupList">${cards||`<div class="empty-state"><strong>Belum ada permintaan penjemputan</strong>Gunakan tombol Buat penjemputan untuk menambahkan jadwal.</div>`}</div><div class="modal-hint">Untuk petugas/admin, perubahan status menjadi Selesai akan otomatis membuat catatan transaksi berdasarkan volume aktual/estimasi. Data masih tersimpan lokal pada browser.</div></article>`;
}

function renderTransactions() {
  const tx=getVisibleTransactions().slice().sort((a,b)=>b.date.localeCompare(a.date));
  const totalVolume=tx.reduce((s,t)=>s+Number(t.volume),0),totalValue=tx.reduce((s,t)=>s+t.volume*t.price,0);
  const canAdd=["admin","petugas"].includes(currentUser.role);
  const action=`<button class="btn btn-outline" id="exportTransactions">↓ Ekspor CSV</button>${canAdd?`<button class="btn btn-primary" id="addTransactionButton">＋ Catat transaksi</button>`:""}`;
  const rows=tx.map(t=>`<tr data-search="${esc((t.id+" "+partnerName(t.partnerId)+" "+t.date).toLowerCase())}"><td class="table-strong">${esc(t.id)}</td><td>${esc(partnerName(t.partnerId))}</td><td>${formatDate(t.date)}</td><td>${number(t.volume)} L</td><td>${rupiah(t.price)}/L</td><td class="money">${rupiah(t.volume*t.price)}</td><td>${statusBadge(t.status)}</td></tr>`).join("");
  return `${pageHeading("KEUANGAN & PENCATATAN","Database transaksi","Rekap transaksi pembelian minyak jelantah dan nilai pembayaran.",action)}
    <section class="transaction-summary"><div class="mini-summary"><small>TOTAL TRANSAKSI</small><b>${number(tx.length)} catatan</b></div><div class="mini-summary"><small>VOLUME TERCATAT</small><b>${number(totalVolume)} liter</b></div><div class="mini-summary"><small>NILAI PEMBELIAN</small><b>${rupiah(totalValue)}</b></div></section>
    <article class="panel"><div class="panel-head"><div><span class="eyebrow">DATA TERSIMPAN</span><h2>Riwayat transaksi</h2><p>Gunakan pencarian untuk menemukan transaksi berdasarkan ID atau mitra.</p></div><span class="status-pill status-selesai">Local database</span></div><div class="filter-row"><div class="search-box"><span>⌕</span><input id="transactionSearch" placeholder="Cari ID transaksi atau nama mitra..."></div><select class="filter-select" id="transactionMonth"><option value="">Semua periode</option>${[...new Set(tx.map(t=>t.date.slice(0,7)))].sort().reverse().map(m=>`<option value="${m}">${new Intl.DateTimeFormat("id-ID",{month:"long",year:"numeric"}).format(new Date(m+"-01T00:00:00"))}</option>`).join("")}</select></div><div class="table-wrap"><table id="transactionsTable"><thead><tr><th>ID TRANSAKSI</th><th>MITRA</th><th>TANGGAL</th><th>VOLUME</th><th>HARGA/LITER</th><th>TOTAL</th><th>STATUS</th></tr></thead><tbody>${rows||`<tr><td colspan="7">Belum ada transaksi.</td></tr>`}</tbody></table></div><div class="table-note">Catatan transaksi disimpan di LocalStorage browser ini. Untuk sinkronisasi antarperangkat, hubungkan ke database cloud seperti Supabase/Firebase.</div></article>`;
}

function renderReports() {
  const tx=getVisibleTransactions(),volume=tx.reduce((s,t)=>s+Number(t.volume),0),value=tx.reduce((s,t)=>s+t.volume*t.price,0),biodiesel=volume/5;
  const months=chartData(),max=Math.max(1,...months.map(m=>m.volume));
  return `${pageHeading("DAMPAK & KEBERLANJUTAN","Laporan dampak lingkungan","Ringkasan kontribusi pengumpulan minyak jelantah dari data transaksi tersimpan.",`<button class="btn btn-outline" id="exportReport">↓ Unduh data CSV</button>`)}
    <section class="impact-banner"><div><span class="eyebrow">WASTE TO ENERGY</span><h2>Setiap liter jelantah punya potensi.</h2><p>JelantahKu membantu menghubungkan minyak jelantah dari UMKM ke pengolah hilir agar dapat dikelola secara lebih tertelusur. Perhitungan biodiesel berikut adalah estimasi berdasarkan asumsi proposal, bukan hasil produksi aktual.</p></div><div class="impact-numbers"><div class="impact-number"><b>${number(volume)} L</b><small>Jelantah terkumpul</small></div><div class="impact-number"><b>${number(biodiesel)} L</b><small>Potensi biodiesel*</small></div></div></section>
    <section class="stats-grid">${statCard("teal","◉","VOLUME TERCATAT",`${number(volume)} L`,"Akumulasi seluruh transaksi")}${statCard("coral","Rp","NILAI PEMBELIAN",rupiah(value),"Nilai transaksi mitra")}${statCard("blue","♧","ESTIMASI BIODIESEL",`${number(biodiesel)} L`,"Asumsi rasio 5 : 1")}${statCard("violet","↗","HARGA MITRA",`${rupiah(PRICE_PER_LITER)}/L`,"Asumsi harga dalam proposal")}</section>
    <article class="panel"><div class="panel-head"><div><span class="eyebrow">REKAP PERIODE</span><h2>Volume pengumpulan per bulan</h2><p>Data berdasarkan tanggal transaksi yang tersimpan.</p></div></div><div class="impact-bars">${months.map(m=>`<div class="impact-bar-row"><span>${esc(m.label)}</span><div class="impact-track"><span style="width:${m.volume/max*100}%"></span></div><b>${number(m.volume)} L</b></div>`).join("")}</div><div class="modal-hint">*Rasio ilustratif 5 liter minyak jelantah menjadi 1 liter biodiesel mengikuti asumsi pada dokumen ide proposal JelantahKu. Hasil aktual bergantung pada mutu bahan baku dan proses pengolahan.</div></article>`;
}

function renderPartners() {
  if(currentUser.role!=="admin") return `<div class="empty-state">Halaman ini hanya tersedia untuk administrator.</div>`;
  return `${pageHeading("MANAJEMEN MITRA","Data mitra UMKM","Daftar mitra penghasil minyak jelantah yang terdaftar dalam sistem demo.")}
    <section class="stats-grid">${statCard("teal","♧","TOTAL MITRA",number(db.partners.length),"Data mitra demo")}${statCard("blue","✓","MITRA AKTIF",number(db.partners.filter(p=>p.status==="Aktif").length),"Status keanggotaan")}${statCard("coral","◉","PERANGKAT IoT",number(db.devices.length),"Wadah terdaftar")}${statCard("violet","↗","AREA LAYANAN","Surabaya","Sukolilo dan sekitarnya")}</section>
    <article class="panel"><div class="panel-head"><div><span class="eyebrow">PARTNER DIRECTORY</span><h2>Daftar mitra</h2><p>Informasi dasar mitra pada prototipe JelantahKu.</p></div></div><div class="partner-grid">${db.partners.map(p=>`<div class="partner-card"><div class="partner-card-top"><span class="partner-avatar">${esc(p.name.split(" ").map(x=>x[0]).slice(0,2).join(""))}</span><div><h3>${esc(p.name)}</h3><small>${esc(p.owner)}</small></div></div><div class="partner-details"><span>Lokasi</span><b>${esc(p.area)}</b></div><div class="partner-details"><span>Telepon</span><b>${esc(p.phone)}</b></div><div class="partner-details"><span>Status</span>${statusBadge(p.status==="Aktif"?"Selesai":"Dibatalkan")}</div></div>`).join("")}</div></article>`;
}

function renderSettings() {
  return `${pageHeading("PREFERENSI APLIKASI","Pengaturan","Informasi akun dan pengelolaan data demo JelantahKu.")}
    <section class="settings-grid"><article class="panel"><div class="panel-head"><div><span class="eyebrow">ACCOUNT PROFILE</span><h2>Informasi akun</h2><p>Akun yang sedang digunakan.</p></div></div><div class="setting-row"><div><b>Nama akun</b><small>${esc(currentUser.name)}</small></div></div><div class="setting-row"><div><b>Email</b><small>${esc(currentUser.email)}</small></div></div><div class="setting-row"><div><b>Hak akses</b><small>${esc({admin:"Administrator",mitra:"Mitra UMKM",petugas:"Petugas Penjemputan"}[currentUser.role])}</small></div></div><div class="setting-row"><div><b>Mode aplikasi</b><small>Prototype / Demo</small></div></div><button class="btn btn-outline" id="settingsLogout">Keluar dari akun</button></article>
    <article class="panel"><div class="panel-head"><div><span class="eyebrow">LOCAL DATA</span><h2>Penyimpanan data</h2><p>Informasi penting mengenai database prototipe.</p></div></div><div class="setting-row"><div><b>Metode penyimpanan</b><small>Browser LocalStorage</small></div><span class="status-pill status-selesai">Aktif</span></div><div class="setting-row"><div><b>Sinkronisasi cloud</b><small>Belum dikonfigurasi</small></div><span class="status-pill status-menunggu">Belum aktif</span></div><div class="setting-row"><div><b>Sensor IoT fisik</b><small>Belum terhubung</small></div><span class="status-pill status-menunggu">Simulasi</span></div><div class="modal-hint">Data demo hanya tersimpan pada browser/perangkat ini. Jangan gunakan akun demo untuk data pribadi atau transaksi keuangan sungguhan. Untuk penggunaan multiuser, diperlukan backend dan database cloud.</div><button class="btn btn-danger" id="resetDemoData" style="margin-top:14px">Reset seluruh data demo</button></article></section>`;
}

function bindPageEvents() {
  document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.go)));
  const addPickup=document.getElementById("addPickupButton")||document.getElementById("dashboardAddPickup");
  if(addPickup) addPickup.addEventListener("click",openPickupModal);
  const addTx=document.getElementById("addTransactionButton");if(addTx)addTx.addEventListener("click",openTransactionModal);
  const sim1=document.getElementById("simulateAllSensors"),sim2=document.getElementById("simulateAllSensors2");
  [sim1,sim2].filter(Boolean).forEach(b=>b.addEventListener("click",simulateSensors));
  const exportTx=document.getElementById("exportTransactions"),exportReport=document.getElementById("exportReport");
  [exportTx,exportReport].filter(Boolean).forEach(b=>b.addEventListener("click",exportCSV));
  const pSearch=document.getElementById("pickupSearch"),pFilter=document.getElementById("pickupFilter");
  if(pSearch)pSearch.addEventListener("input",filterPickupRows);
  if(pFilter)pFilter.addEventListener("change",filterPickupRows);
  document.querySelectorAll("[data-pickup-status]").forEach(select=>select.addEventListener("change",()=>changePickupStatus(select.dataset.pickupStatus,select.value)));
  const tSearch=document.getElementById("transactionSearch"),tMonth=document.getElementById("transactionMonth");
  if(tSearch)tSearch.addEventListener("input",filterTransactionRows);
  if(tMonth)tMonth.addEventListener("change",filterTransactionRows);
  const settingsLogout=document.getElementById("settingsLogout");if(settingsLogout)settingsLogout.addEventListener("click",logout);
  const reset=document.getElementById("resetDemoData");if(reset)reset.addEventListener("click",resetDatabase);
}
function filterPickupRows() {
  const q=(document.getElementById("pickupSearch")?.value||"").toLowerCase(),status=document.getElementById("pickupFilter")?.value||"";
  document.querySelectorAll("#pickupList .pickup-record").forEach(row=>{
    const text=row.textContent.toLowerCase(),badge=row.querySelector(".status-pill")?.textContent||"";
    row.style.display=(!q||text.includes(q))&&(!status||badge===status)?"grid":"none";
  });
}
function filterTransactionRows() {
  const q=(document.getElementById("transactionSearch")?.value||"").toLowerCase(),month=document.getElementById("transactionMonth")?.value||"";
  document.querySelectorAll("#transactionsTable tbody tr").forEach(row=>{
    const text=row.textContent.toLowerCase(),date=row.children[2]?.textContent||"";
    // month filter is checked against the row's data attribute when present
    const rawDate=row.dataset.date||"";
    row.style.display=(!q||text.includes(q))&&(!month||rawDate.startsWith(month))?"table-row":"none";
  });
  // If date attributes were not present, use the matching source order to avoid hiding everything on month filter.
  if(month) {
    const rows=[...document.querySelectorAll("#transactionsTable tbody tr")];
    const source=getVisibleTransactions().slice().sort((a,b)=>b.date.localeCompare(a.date));
    rows.forEach((row,i)=>{const item=source[i];if(item)row.style.display=(!q||row.textContent.toLowerCase().includes(q))&&item.date.startsWith(month)?"table-row":"none";});
  }
}
function openModal(title,eyebrow,content,onSubmit) {
  document.getElementById("modalTitle").textContent=title;
  document.getElementById("modalEyebrow").textContent=eyebrow;
  document.getElementById("modalContent").innerHTML=content;
  const back=document.getElementById("modalBackdrop");back.classList.add("show");back.setAttribute("aria-hidden","false");
  modalSubmit=onSubmit;
  document.getElementById("modalForm")?.addEventListener("submit",e=>{e.preventDefault();if(modalSubmit)modalSubmit(new FormData(e.currentTarget));});
}
function closeModal() {
  const back=document.getElementById("modalBackdrop");back.classList.remove("show");back.setAttribute("aria-hidden","true");modalSubmit=null;
}
function openPickupModal() {
  const partnerOptions=(currentUser.role==="mitra"?db.partners.filter(p=>p.id===currentUser.partnerId):db.partners).map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("");
  const content=`<form id="modalForm"><div class="form-grid">
    <div class="form-field"><label for="pickupPartner">Mitra UMKM</label><select id="pickupPartner" name="partnerId" required>${partnerOptions}</select></div>
    <div class="form-field"><label for="pickupDate">Tanggal jemput</label><input id="pickupDate" name="date" type="date" min="${dateToday()}" value="${dateToday()}" required></div>
    <div class="form-field"><label for="pickupTime">Rentang waktu</label><select id="pickupTime" name="time" required><option value="">Pilih waktu</option><option>08.00–10.00 WIB</option><option>10.00–12.00 WIB</option><option>13.00–15.00 WIB</option><option>15.00–17.00 WIB</option></select></div>
    <div class="form-field"><label for="pickupEstimate">Estimasi volume (liter)</label><input id="pickupEstimate" name="estimate" type="number" min="1" max="500" value="20" required></div>
    <div class="form-field full"><label for="pickupAddress">Alamat penjemputan</label><textarea id="pickupAddress" name="address" rows="2" placeholder="Masukkan alamat lengkap lokasi UMKM" required></textarea></div>
    <div class="form-field full"><label for="pickupNote">Catatan tambahan (opsional)</label><input id="pickupNote" name="note" placeholder="Contoh: Hubungi saat petugas tiba"></div>
    </div><div class="modal-hint">Permintaan akan disimpan ke database demo pada browser ini. Admin/petugas dapat memperbarui status penjemputan.</div><div class="modal-actions"><button type="button" class="btn btn-secondary" id="cancelModal">Batal</button><button type="submit" class="btn btn-primary">Simpan permintaan</button></div></form>`;
  openModal("Buat penjemputan","FORMULIR JEMPUT",content,form=>{
    const item={id:`JPK-${String(Date.now()).slice(-6)}`,partnerId:form.get("partnerId"),date:form.get("date"),time:form.get("time"),address:form.get("address").trim(),estimate:Number(form.get("estimate")),actual:0,status:"Menunggu",note:form.get("note").trim(),createdAt:Date.now(),transactionId:null};
    if(!item.address){showToast("Alamat wajib diisi.");return;}
    db.pickups.push(item);saveDatabase();closeModal();navigate("pickups");showToast("Permintaan penjemputan berhasil disimpan.");
  });
  document.getElementById("cancelModal").addEventListener("click",closeModal);
}
function openTransactionModal() {
  const options=db.partners.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("");
  const content=`<form id="modalForm"><div class="form-grid">
    <div class="form-field"><label for="txPartner">Mitra UMKM</label><select id="txPartner" name="partnerId" required>${options}</select></div>
    <div class="form-field"><label for="txDate">Tanggal transaksi</label><input id="txDate" name="date" type="date" value="${dateToday()}" required></div>
    <div class="form-field"><label for="txVolume">Volume (liter)</label><input id="txVolume" name="volume" type="number" min="0.1" step="0.1" value="20" required></div>
    <div class="form-field"><label for="txPrice">Harga per liter (Rp)</label><input id="txPrice" name="price" type="number" min="1" value="${PRICE_PER_LITER}" required></div>
    <div class="form-field full"><label for="txNote">Catatan</label><input id="txNote" name="note" placeholder="Catatan serah terima (opsional)"></div>
    </div><div class="modal-hint">Total transaksi dihitung otomatis berdasarkan volume × harga per liter. Catatan akan disimpan pada database lokal.</div><div class="modal-actions"><button type="button" class="btn btn-secondary" id="cancelModal">Batal</button><button type="submit" class="btn btn-primary">Simpan transaksi</button></div></form>`;
  openModal("Catat transaksi baru","PENCATATAN TRANSAKSI",content,form=>{
    const item={id:`TRX-${String(Date.now()).slice(-6)}`,partnerId:form.get("partnerId"),date:form.get("date"),volume:Number(form.get("volume")),price:Number(form.get("price")),status:"Selesai",note:form.get("note").trim()};
    if(item.volume<=0||item.price<=0){showToast("Volume dan harga harus lebih dari nol.");return;}
    db.transactions.push(item);saveDatabase();closeModal();navigate("transactions");showToast("Transaksi berhasil disimpan.");
  });
  document.getElementById("cancelModal").addEventListener("click",closeModal);
}
function changePickupStatus(id,newStatus) {
  const p=db.pickups.find(x=>x.id===id);if(!p)return;
  p.status=newStatus;
  if(newStatus==="Selesai"&&!p.transactionId) {
    const volume=Number(p.actual)||Number(p.estimate);
    const trx={id:`TRX-${String(Date.now()).slice(-6)}`,partnerId:p.partnerId,date:dateToday(),volume,price:PRICE_PER_LITER,status:"Selesai",note:`Dibuat otomatis dari ${p.id}`};
    db.transactions.push(trx);p.transactionId=trx.id;p.actual=volume;
  }
  saveDatabase();updatePickupNavCount();navigate("pickups");
  showToast(newStatus==="Selesai"?"Penjemputan selesai dan transaksi otomatis dicatat.":"Status penjemputan diperbarui.");
}
function simulateSensors() {
  let devices=db.devices;if(currentUser.role==="mitra")devices=devices.filter(d=>d.partnerId===currentUser.partnerId);
  devices.forEach(d=>{d.volume=Math.floor(Math.random()*25)+12;d.turbidity=["Jernih","Sedang","Keruh"][Math.floor(Math.random()*3)];d.battery=Math.max(55,Math.min(100,d.battery+Math.floor(Math.random()*7)-3));d.updatedAt=Date.now();});
  saveDatabase();navigate("monitoring");showToast("Data sensor simulasi berhasil diperbarui.");
}
function exportCSV() {
  const rows=[["ID Transaksi","Mitra","Tanggal","Volume (L)","Harga/Liter (Rp)","Total (Rp)","Status"],...getVisibleTransactions().map(t=>[t.id,partnerName(t.partnerId),t.date,t.volume,t.price,t.volume*t.price,t.status])];
  const csv=rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(",")).join("\n");
  const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="jelantahku-riwayat-transaksi.csv";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);showToast("File CSV berhasil diunduh.");
}
function resetDatabase() {
  if(!confirm("Reset seluruh data demo ke data awal? Perubahan lokal akan hilang."))return;
  db=initialDatabase();saveDatabase();navigate("dashboard");showToast("Database demo dikembalikan ke kondisi awal.");
}

document.addEventListener("DOMContentLoaded",()=>{
  if(!localStorage.getItem(DB_KEY)){saveDatabase();}
  document.getElementById("loginForm").addEventListener("submit",e=>{
    e.preventDefault();const email=document.getElementById("loginEmail").value.trim().toLowerCase(),password=document.getElementById("loginPassword").value;
    const user=DEMO_USERS.find(u=>u.email===email&&u.password===password);
    if(!user){document.getElementById("loginError").textContent="Email atau password tidak sesuai. Gunakan salah satu akun demo di bawah.";return;}
    document.getElementById("loginError").textContent="";setSession(user);
  });
  document.querySelectorAll("[data-demo]").forEach(button=>button.addEventListener("click",()=>{
    const role=button.dataset.demo,user=DEMO_USERS.find(u=>u.role===role);
    document.getElementById("loginEmail").value=user.email;document.getElementById("loginPassword").value=DEMO_PASSWORD;document.getElementById("loginError").textContent="";
  }));
  document.getElementById("togglePassword").addEventListener("click",()=>{
    const input=document.getElementById("loginPassword"),show=input.type==="password";input.type=show?"text":"password";document.getElementById("togglePassword").textContent=show?"Sembunyikan":"Lihat";
  });
  document.getElementById("logoutButton").addEventListener("click",logout);
  document.getElementById("topUserMenu").addEventListener("click",logout);
  document.getElementById("mobileMenu").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
  document.getElementById("mainNav").addEventListener("click",e=>{const button=e.target.closest("[data-page]");if(button)navigate(button.dataset.page);});
  document.getElementById("notificationButton").addEventListener("click",()=>showToast("Tidak ada notifikasi baru pada mode demo."));
  document.getElementById("modalClose").addEventListener("click",closeModal);
  document.getElementById("modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
  if(tryRestoreSession())showApp();else showLogin();
});
