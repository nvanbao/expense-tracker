const STORAGE_KEY = "expense-tracker-data";
const BUDGET_KEY = "expense-tracker-budgets";

const form = document.getElementById("expense-form");
const amountInput = document.getElementById("amount");
const categorySelect = document.getElementById("category");
const noteInput = document.getElementById("note");
const dateInput = document.getElementById("date");
const errorEl = document.getElementById("form-error");
const listEl = document.getElementById("expense-list");
const emptyEl = document.getElementById("empty");
const totalEl = document.getElementById("total");
const topExpenseEl = document.getElementById("top-expense");
const byCategoryEl = document.getElementById("by-category");
const monthlyTrendEl = document.getElementById("monthly-trend");
const monthInput = document.getElementById("month-filter");
const categoryFilter = document.getElementById("category-filter");
const searchInput = document.getElementById("search-input");
const sortBySelect = document.getElementById("sort-by");
const submitBtn = document.getElementById("submit-btn");
const cancelEditBtn = document.getElementById("cancel-edit");
const budgetMonthLabel = document.getElementById("budget-month-label");
const budgetInput = document.getElementById("budget-input");
const saveBudgetBtn = document.getElementById("save-budget");
const clearBudgetBtn = document.getElementById("clear-budget");
const budgetErrorEl = document.getElementById("budget-error");
const budgetSummaryEl = document.getElementById("budget-summary");
const budgetStatusEl = document.getElementById("budget-status");
const budgetBarFillEl = document.getElementById("budget-bar-fill");

function isExpenseShape(e) {
    return (
        e &&
        Number.isInteger(e.id) &&
        Number.isInteger(e.amount) &&
        e.amount > 0 &&
        CATEGORIES.includes(e.category) &&
        isValidDate(e.date) &&
        typeof e.note === "string"
    );
}

function loadExpenses() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(data) ? data.filter(isExpenseShape) : [];
    } catch (error) {
        return [];
    }
}

function saveExpenses() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    } catch (error) {
        // bỏ qua nếu trình duyệt chặn localStorage
    }
}

function todayString() {
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${month}-${day}`;
}

let expenses = loadExpenses();
let budgets = loadBudgets();
let editingId = null;

function loadBudgets() {
    try {
        const data = JSON.parse(localStorage.getItem(BUDGET_KEY));
        return data && typeof data === "object" && !Array.isArray(data) ? data : {};
    } catch (error) {
        return {};
    }
}

function saveBudgets() {
    try {
        localStorage.setItem(BUDGET_KEY, JSON.stringify(budgets));
    } catch (error) {
        // bỏ qua nếu trình duyệt chặn localStorage
    }
}

CATEGORIES.forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    categorySelect.appendChild(option);

    if (categoryFilter) {
        const filterOpt = document.createElement("option");
        filterOpt.value = name;
        filterOpt.textContent = name;
        categoryFilter.appendChild(filterOpt);
    }
});
dateInput.value = todayString();

function startEdit(expense) {
    editingId = expense.id;
    amountInput.value = String(expense.amount);
    categorySelect.value = expense.category;
    noteInput.value = expense.note;
    dateInput.value = expense.date;
    errorEl.textContent = "";
    if (submitBtn) submitBtn.textContent = "Lưu thay đổi";
    if (cancelEditBtn) cancelEditBtn.hidden = false;
    form.classList.add("editing");
    amountInput.focus();
}

function cancelEdit() {
    editingId = null;
    amountInput.value = "";
    noteInput.value = "";
    dateInput.value = todayString();
    errorEl.textContent = "";
    if (submitBtn) submitBtn.textContent = "Thêm khoản chi";
    if (cancelEditBtn) cancelEditBtn.hidden = true;
    form.classList.remove("editing");
}

function removeExpense(id) {
    if (editingId === id) cancelEdit();
    expenses = expenses.filter((e) => e.id !== id);
    saveExpenses();
    render();
}

const clearAllBtn = document.getElementById("clear-all");
if (clearAllBtn) {
    clearAllBtn.addEventListener("click", () => {
        if (!expenses.length) return;
        if (!confirm(`Xóa toàn bộ ${expenses.length} khoản chi? Hành động này không thể hoàn tác.`)) return;
        if (editingId !== null) cancelEdit();
        expenses = [];
        saveExpenses();
        render();
    });
}

function renderCategories(items) {
    byCategoryEl.innerHTML = "";
    totalsByCategory(items).forEach((row) => {
        const wrapper = document.createElement("div");
        wrapper.className = "category-row";
        const label = document.createElement("div");
        label.className = "category-label";
        label.textContent = `${row.category}: ${formatVND(row.total)} (${row.percent}%)`;
        const bar = document.createElement("div");
        bar.className = "bar";
        const fill = document.createElement("div");
        fill.className = "bar-fill";
        fill.style.width = `${row.percent}%`;
        bar.appendChild(fill);
        wrapper.appendChild(label);
        wrapper.appendChild(bar);
        byCategoryEl.appendChild(wrapper);
    });
}

function activeBudgetMonth() {
    return monthInput.value || todayString().slice(0, 7);
}

function renderBudget() {
    if (!budgetMonthLabel) return;
    const month = activeBudgetMonth();
    budgetMonthLabel.textContent = month;
    const budget = budgets[month] || null;
    if (clearBudgetBtn) clearBudgetBtn.hidden = !budget;
    if (document.activeElement !== budgetInput) {
        budgetInput.value = budget ? String(budget) : "";
    }
    const spent = totalAmount(filterByMonth(expenses, month));
    const info = budgetStatus(spent, budget);
    if (!info) {
        budgetSummaryEl.hidden = true;
        return;
    }
    budgetSummaryEl.hidden = false;
    budgetBarFillEl.style.width = `${Math.min(100, info.percent)}%`;
    budgetBarFillEl.className = `bar-fill ${info.status}`;
    budgetStatusEl.className = info.status;
    if (info.status === "exceeded") {
        budgetStatusEl.textContent = `Vượt ngân sách ${formatVND(-info.remaining)} (${info.percent}% / ${formatVND(info.budget)})`;
    } else if (info.status === "warning") {
        budgetStatusEl.textContent = `Sắp chạm ngân sách (${info.percent}%) · Còn ${formatVND(info.remaining)}`;
    } else {
        budgetStatusEl.textContent = `Đã dùng ${formatVND(info.spent)} / ${formatVND(info.budget)} (${info.percent}%) · Còn ${formatVND(info.remaining)}`;
    }
}

function getFilteredItems() {
    return filterExpenses(expenses, {
        month: monthInput.value,
        category: categoryFilter ? categoryFilter.value : "",
        query: searchInput ? searchInput.value : "",
    });
}

function renderMonthlyTrend() {
    if (!monthlyTrendEl) return;
    const rows = monthlyTotals(expenses);
    monthlyTrendEl.innerHTML = "";
    if (rows.length === 0) {
        const li = document.createElement("li");
        li.textContent = "Chưa có dữ liệu các tháng.";
        monthlyTrendEl.appendChild(li);
        return;
    }
    rows.slice(0, 6).forEach((row) => {
        const li = document.createElement("li");
        li.innerHTML = `<span>${row.month} (${row.count} khoản)</span><strong>${formatVND(row.total)}</strong>`;
        monthlyTrendEl.appendChild(li);
    });
}

function render() {
    const sortMode = sortBySelect ? sortBySelect.value : "newest";
    const items = sortExpenses(getFilteredItems(), sortMode);
    listEl.innerHTML = "";
    emptyEl.hidden = items.length > 0;
    totalEl.textContent = `Tổng chi: ${formatVND(totalAmount(items))}`;
    const top = topExpense(items);
    if (topExpenseEl) {
        if (top) {
            topExpenseEl.hidden = false;
            topExpenseEl.textContent =
                `Lớn nhất: ${formatVND(top.amount)} (${top.category}${top.note ? ` · ${top.note}` : ""})` +
                ` · Trung bình/ngày: ${formatVND(dailyAverage(items))}`;
        } else {
            topExpenseEl.hidden = true;
        }
    }
    renderCategories(items);
    renderBudget();
    renderMonthlyTrend();
    items.forEach((e) => {
        const li = document.createElement("li");
        const text = document.createElement("span");
        text.textContent = `${e.date} · ${e.category} · ${formatVND(e.amount)}` + (e.note ? ` · ${e.note}` : "");
        const actions = document.createElement("div");
        actions.className = "item-actions";
        const editBtn = document.createElement("button");
        editBtn.textContent = "Sửa";
        editBtn.className = "edit";
        editBtn.type = "button";
        editBtn.addEventListener("click", () => startEdit(e));
        const removeBtn = document.createElement("button");
        removeBtn.textContent = "Xóa";
        removeBtn.className = "remove";
        removeBtn.type = "button";
        removeBtn.addEventListener("click", () => removeExpense(e.id));
        actions.appendChild(editBtn);
        actions.appendChild(removeBtn);
        li.appendChild(text);
        li.appendChild(actions);
        listEl.appendChild(li);
    });
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = {
        amount: amountInput.value,
        category: categorySelect.value,
        note: noteInput.value,
        date: dateInput.value,
    };
    try {
        if (editingId !== null) {
            expenses = updateExpense(expenses, editingId, fields);
            cancelEdit();
        } else {
            const id = expenses.reduce((max, e) => Math.max(max, e.id), 0) + 1;
            expenses.push(createExpense(fields, id));
            amountInput.value = "";
            noteInput.value = "";
            errorEl.textContent = "";
        }
    } catch (error) {
        errorEl.textContent = error.message;
        return;
    }
    saveExpenses();
    amountInput.focus();
    render();
});

if (cancelEditBtn) {
    cancelEditBtn.addEventListener("click", cancelEdit);
}

monthInput.addEventListener("change", render);
if (categoryFilter) categoryFilter.addEventListener("change", render);
if (searchInput) searchInput.addEventListener("input", render);
if (sortBySelect) sortBySelect.addEventListener("change", render);

if (saveBudgetBtn) {
    saveBudgetBtn.addEventListener("click", () => {
        const value = parseAmount(budgetInput.value);
        if (value === null) {
            budgetErrorEl.textContent = "Ngân sách không hợp lệ";
            return;
        }
        budgetErrorEl.textContent = "";
        budgets[activeBudgetMonth()] = value;
        saveBudgets();
        renderBudget();
    });
}

if (clearBudgetBtn) {
    clearBudgetBtn.addEventListener("click", () => {
        delete budgets[activeBudgetMonth()];
        saveBudgets();
        budgetErrorEl.textContent = "";
        budgetInput.value = "";
        renderBudget();
    });
}

document.getElementById("clear-month").addEventListener("click", () => {
    monthInput.value = "";
    if (categoryFilter) categoryFilter.value = "";
    if (searchInput) searchInput.value = "";
    render();
});

document.getElementById("export-csv").addEventListener("click", () => {
    const items = getFilteredItems();
    if (items.length === 0) return;
    const blob = new Blob(["\ufeff" + toCsv(items)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = monthInput.value ? `chi-tieu-${monthInput.value}.csv` : "chi-tieu.csv";
    link.click();
    URL.revokeObjectURL(url);
});

const backupStatusEl = document.getElementById("backup-status");
const exportJsonBtn = document.getElementById("export-json");
const importJsonInput = document.getElementById("import-json");

if (exportJsonBtn) {
    exportJsonBtn.addEventListener("click", () => {
        if (expenses.length === 0) {
            if (backupStatusEl) backupStatusEl.textContent = "Chưa có dữ liệu để sao lưu.";
            return;
        }
        const blob = new Blob([JSON.stringify(expenses, null, 2)], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `expense-backup-${todayString()}.json`;
        link.click();
        URL.revokeObjectURL(url);
        if (backupStatusEl) backupStatusEl.textContent = `Đã sao lưu ${expenses.length} khoản chi.`;
    });
}

if (importJsonInput) {
    importJsonInput.addEventListener("change", async (event) => {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        try {
            const text = await file.text();
            const parsed = JSON.parse(text);
            const restored = validateImportedExpenses(parsed);
            expenses = restored;
            saveExpenses();
            cancelEdit();
            render();
            if (backupStatusEl) backupStatusEl.textContent = `Đã khôi phục ${restored.length} khoản chi.`;
        } catch (err) {
            if (backupStatusEl) backupStatusEl.textContent = err.message || "File sao lưu không hợp lệ.";
        } finally {
            importJsonInput.value = "";
        }
    });
}

render();
