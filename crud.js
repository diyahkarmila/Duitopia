let transactions = [];

function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

function showDashboardAlert(type, message) {
  const alertBox = document.getElementById("dashboardAlert");
  if (!alertBox) return;
  alertBox.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  </div>`;
}

function resetForm() {
  document.getElementById("transactionForm").reset();
  document.getElementById("transactionId").value = "";
  document.getElementById("submitBtn").textContent = "Simpan Transaksi";
  document.getElementById("transactionDate").valueAsDate = new Date();
}

function getFormData(currentUser) {
  return {
    userId: currentUser.uid,
    userEmail: currentUser.email,
    title: document.getElementById("title").value.trim(),
    amount: Number(document.getElementById("amount").value),
    type: document.getElementById("type").value,
    category: document.getElementById("category").value.trim(),
    transactionDate: document.getElementById("transactionDate").value,
    paymentMethod: document.getElementById("paymentMethod").value,
    status: document.getElementById("status").value,
    priority: document.getElementById("priority").value,
    location: document.getElementById("location").value.trim(),
    note: document.getElementById("note").value.trim()
  };
}

function validateData(data) {
  return data.title && data.amount > 0 && data.type && data.category && data.transactionDate &&
    data.paymentMethod && data.status && data.priority && data.location;
}

async function createTransaction(data) {
  const newRef = db.ref("transactions").push();
  await newRef.set({
    ...data,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });
}

async function updateTransaction(id, data) {
  await db.ref("transactions/" + id).update({
    ...data,
    updatedAt: new Date().toISOString()
  });
}

async function deleteTransaction(id) {
  await db.ref("transactions/" + id).remove();
}

function fillFormForEdit(id) {
  const item = transactions.find((trx) => trx.id === id);
  if (!item) return;

  document.getElementById("transactionId").value = item.id;
  document.getElementById("title").value = item.title || "";
  document.getElementById("amount").value = item.amount || "";
  document.getElementById("type").value = item.type || "expense";
  document.getElementById("category").value = item.category || "";
  document.getElementById("transactionDate").value = item.transactionDate || "";
  document.getElementById("paymentMethod").value = item.paymentMethod || "Cash";
  document.getElementById("status").value = item.status || "Selesai";
  document.getElementById("priority").value = item.priority || "Sedang";
  document.getElementById("location").value = item.location || "";
  document.getElementById("note").value = item.note || "";
  document.getElementById("submitBtn").textContent = "Update Transaksi";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderSummary() {
  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const expense = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  document.getElementById("totalIncome").textContent = formatRupiah(income);
  document.getElementById("totalExpense").textContent = formatRupiah(expense);
  document.getElementById("totalBalance").textContent = formatRupiah(income - expense);
}

function renderTable() {
  const tbody = document.getElementById("transactionTableBody");
  const search = document.getElementById("searchInput").value.toLowerCase();
  const filterType = document.getElementById("filterType").value;

  let filtered = transactions.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(search) || item.category.toLowerCase().includes(search);
    const matchesType = filterType === "all" ? true : item.type === filterType;
    return matchesSearch && matchesType;
  });

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">Data tidak ditemukan.</td></tr>`;
    renderSummary();
    return;
  }

  filtered.sort((a, b) => new Date(b.transactionDate) - new Date(a.transactionDate));

  tbody.innerHTML = filtered.map((item) => `
    <tr>
      <td>
        <div class="fw-semibold">${item.title}</div>
        <small class="text-muted">${item.location}</small>
      </td>
      <td>
        <span class="badge ${item.type === "income" ? "text-bg-success" : "text-bg-danger"}">
          ${item.type === "income" ? "Pemasukan" : "Pengeluaran"}
        </span>
      </td>
      <td>${item.category}</td>
      <td>${item.transactionDate}</td>
      <td class="fw-semibold">${formatRupiah(item.amount)}</td>
      <td>
        <span class="badge ${item.status === "Selesai" ? "text-bg-primary" : "text-bg-warning"}">${item.status}</span>
      </td>
      <td>
        <div class="d-flex gap-2">
          <button class="btn btn-sm btn-outline-primary" onclick="fillFormForEdit('${item.id}')">Edit</button>
          <button class="btn btn-sm btn-outline-danger" onclick="handleDelete('${item.id}')">Hapus</button>
        </div>
      </td>
    </tr>
  `).join("");

  renderSummary();
}

async function handleDelete(id) {
  const confirmDelete = confirm("Yakin ingin menghapus transaksi ini?");
  if (!confirmDelete) return;
  try {
    await deleteTransaction(id);
    showDashboardAlert("success", "Data berhasil dihapus.");
  } catch (error) {
    showDashboardAlert("danger", error.message);
  }
}

function loadTransactions() {
  auth.onAuthStateChanged((user) => {
    if (!user) return;

    db.ref("transactions").on("value", (snapshot) => {
      const data = snapshot.val() || {};
      transactions = Object.keys(data)
        .map((key) => ({ id: key, ...data[key] }))
        .filter((item) => item.userId === user.uid);

      renderTable();
    });
  });
}

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("transactionForm");
  if (!form) return;

  resetForm();
  loadTransactions();

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const currentUser = auth.currentUser;
    if (!currentUser) {
      showDashboardAlert("danger", "Sesi login tidak ditemukan.");
      return;
    }

    const id = document.getElementById("transactionId").value;
    const data = getFormData(currentUser);

    if (!validateData(data)) {
      showDashboardAlert("warning", "Lengkapi semua field wajib dan pastikan jumlah lebih dari 0.");
      return;
    }

    try {
      if (id) {
        await updateTransaction(id, data);
        showDashboardAlert("success", "Data berhasil diperbarui.");
      } else {
        await createTransaction(data);
        showDashboardAlert("success", "Data berhasil ditambahkan.");
      }
      resetForm();
    } catch (error) {
      showDashboardAlert("danger", error.message);
    }
  });

  document.getElementById("cancelEditBtn").addEventListener("click", resetForm);
  document.getElementById("searchInput").addEventListener("input", renderTable);
  document.getElementById("filterType").addEventListener("change", renderTable);
});
