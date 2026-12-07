const STORAGE_KEY = "jelantahku-demo-v1";
const DEFAULT_STATE = {
  volume: 28,
  capacity: 40,
  turbidity: "Sedang",
  updatedAt: null,
  bookings: [],
  transactions: [
    { date: "12 Nov 2026", volume: 12, price: 6000, status: "Selesai" },
    { date: "28 Okt 2026", volume: 16, price: 6000, status: "Selesai" }
  ]
};

let state = loadState();
let toastTimer;

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...structuredClone(DEFAULT_STATE), ...JSON.parse(saved) } : structuredClone(DEFAULT_STATE);
  } catch (error) {
    console.warn("Data demo tidak dapat dibaca, memakai data awal.", error);
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value);
}

function formatDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric"
  }).format(date);
}

function getNowLabel() {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit"
  }).format(new Date());
}

function renderDashboard() {
  const volume = Number(state.volume) || 0;
  const capacity = Number(state.capacity) || 40;
  const percent = Math.min(100, Math.round((volume / capacity) * 100));
  const income = volume * 6000;
  const biodiesel = volume / 5;
  const biodieselText = biodiesel.toLocaleString("id-ID", { maximumFractionDigits: 1 });

  document.getElementById("volumeValue").textContent = volume;
  document.getElementById("incomeValue").textContent = formatRupiah(income);
  document.getElementById("containerStatus").innerHTML =
    `${percent}% <span class="status-chip">${percent >= 80 ? "Hampir penuh" : "Terisi"}</span>`;
  document.getElementById("biodieselValue").textContent = biodieselText;
  document.getElementById("tankVolume").textContent = `${volume} L`;
  document.getElementById("levelPercent").textContent = `${percent}%`;
  document.getElementById("levelBar").style.width = `${percent}%`;
  document.getElementById("tankLiquid").style.height = `${percent}%`;
  document.getElementById("qualityValue").textContent = state.turbidity;
  document.getElementById("impactVolume").textContent = `${volume} L`;
  document.getElementById("impactBiodiesel").textContent = `${biodieselText} L`;
  document.getElementById("lastUpdated").textContent = state.updatedAt || "Data awal demo";

  const qualityScale = document.querySelector(".quality-scale");
  const qualityIndex = { "Jernih": 0, "Sedang": 1, "Keruh": 2 }[state.turbidity] ?? 1;
  [...qualityScale.children].forEach((item, index) => item.classList.toggle("active", index === qualityIndex));

  renderBookings();
  renderTransactions();
}

function renderBookings() {
  const container = document.getElementById("nextPickup");
  const latest = [...state.bookings].sort((a, b) => a.createdAt - b.createdAt).at(-1);

  if (!latest) {
    container.innerHTML = `
      <div class="empty-calendar">▦</div>
      <strong>Belum ada jadwal</strong>
      <p>Jadwalkan penjemputan agar minyak jelantah Anda dapat segera dikumpulkan.</p>
      <button class="btn btn-primary full-width" id="openPickupInline">＋ Buat Jadwal Penjemputan</button>`;
    document.getElementById("openPickupInline").addEventListener("click", openModal);
    return;
  }

  container.innerHTML = `
    <div class="empty-calendar">✓</div>
    <strong>Permintaan penjemputan tercatat</strong>
    <div class="pickup-card-content">
      <div class="pickup-date">${formatDate(latest.date)}</div>
      <p><strong>Waktu:</strong> ${escapeHTML(latest.time)}</p>
      <p><strong>Alamat:</strong> ${escapeHTML(latest.address)}</p>
      <span class="table-status">Menunggu konfirmasi</span>
    </div>
    <button class="btn btn-outline full-width" id="openPickupInline">＋ Buat Jadwal Lain</button>`;
  document.getElementById("openPickupInline").addEventListener("click", openModal);
}

function renderTransactions() {
  const tbody = document.getElementById("transactionRows");
  tbody.innerHTML = state.transactions.map((item) => {
    const total = Number(item.volume) * Number(item.price);
    return `<tr>
      <td>${escapeHTML(item.date)}</td>
      <td>${Number(item.volume)} L</td>
      <td>${formatRupiah(Number(item.price))}</td>
      <td class="money">${formatRupiah(total)}</td>
      <td><span class="table-status">${escapeHTML(item.status)}</span></td>
    </tr>`;
  }).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

function openModal() {
  const modal = document.getElementById("pickupModal");
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  document.getElementById("pickupDate").focus();
}

function closeModal() {
  const modal = document.getElementById("pickupModal");
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
}

function setMinimumDate() {
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString().split("T")[0];
  const dateInput = document.getElementById("pickupDate");
  dateInput.min = localDate;
  dateInput.value = localDate;
}

function handlePickupSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;

  const formData = new FormData(form);
  const booking = {
    id: Date.now(),
    date: formData.get("pickupDate"),
    time: formData.get("pickupTime"),
    address: formData.get("pickupAddress").trim(),
    note: formData.get("pickupNote").trim(),
    status: "Menunggu konfirmasi",
    createdAt: Date.now()
  };

  state.bookings.push(booking);
  saveState();
  renderDashboard();
  form.reset();
  setMinimumDate();
  closeModal();
  showToast("Permintaan penjemputan tersimpan di browser.");
}

function simulateSensor() {
  state.volume = Math.floor(Math.random() * 22) + 18; // 18–39 liter
  const qualities = ["Jernih", "Sedang", "Keruh"];
  state.turbidity = qualities[Math.floor(Math.random() * qualities.length)];
  state.updatedAt = getNowLabel();
  saveState();
  renderDashboard();
  showToast("Pembacaan sensor demo berhasil diperbarui.");
}

function exportCSV() {
  const header = ["Tanggal", "Volume (liter)", "Harga per liter (Rp)", "Total (Rp)", "Status"];
  const rows = state.transactions.map((item) => [
    item.date, item.volume, item.price, item.volume * item.price, item.status
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "riwayat-transaksi-jelantahku.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("File CSV berhasil disiapkan.");
}

function resetDemo() {
  const confirmed = window.confirm("Kembalikan data website ke kondisi demo awal?");
  if (!confirmed) return;
  state = structuredClone(DEFAULT_STATE);
  saveState();
  renderDashboard();
  showToast("Data demo berhasil direset.");
}

function setupNavigation() {
  const sidebar = document.getElementById("sidebar");
  document.getElementById("mobileMenu").addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      document.querySelectorAll(".nav-link").forEach((item) => item.classList.remove("active"));
      link.classList.add("active");
      sidebar.classList.remove("open");
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderDashboard();
  setMinimumDate();

  document.getElementById("openPickup").addEventListener("click", openModal);
  document.getElementById("openPickupTop").addEventListener("click", openModal);
  document.getElementById("closeModal").addEventListener("click", closeModal);
  document.getElementById("cancelModal").addEventListener("click", closeModal);
  document.getElementById("pickupForm").addEventListener("submit", handlePickupSubmit);
  document.getElementById("simulateSensor").addEventListener("click", simulateSensor);
  document.getElementById("exportCsv").addEventListener("click", exportCSV);
  document.getElementById("resetDemo").addEventListener("click", resetDemo);
  document.getElementById("pickupModal").addEventListener("click", (event) => {
    if (event.target.id === "pickupModal") closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });
  setupNavigation();
});
