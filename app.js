const STORAGE_KEY = "expense-tracker-data";

const form = document.getElementById("expense-form");
const amountInput = document.getElementById("amount");
const categorySelect = document.getElementById("category");
const noteInput = document.getElementById("note");
const dateInput = document.getElementById("date");
const errorEl = document.getElementById("form-error");
const listEl = document.getElementById("expense-list");
const emptyEl = document.getElementById("empty");
const totalEl = document.getElementById("total");
const byCategoryEl = document.getElementById("by-category");
const monthInput = document.getElementById("month-filter");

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

CATEGORIES.forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    categorySelect.appendChild(option);
});
dateInput.value = todayString();

function removeExpense(id) {
    expenses = expenses.filter((e) => e.id !== id);
    saveExpenses();
    render();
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

function render() {
    const items = sortNewestFirst(filterByMonth(expenses, monthInput.value));
    listEl.innerHTML = "";
    emptyEl.hidden = items.length > 0;
    totalEl.textContent = `Tổng chi: ${formatVND(totalAmount(items))}`;
    renderCategories(items);
    items.forEach((e) => {
        const li = document.createElement("li");
        const text = document.createElement("span");
        text.textContent = `${e.date} · ${e.category} · ${formatVND(e.amount)}` + (e.note ? ` · ${e.note}` : "");
        const removeBtn = document.createElement("button");
        removeBtn.textContent = "Xóa";
        removeBtn.className = "remove";
        removeBtn.addEventListener("click", () => removeExpense(e.id));
        li.appendChild(text);
        li.appendChild(removeBtn);
        listEl.appendChild(li);
    });
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const id = expenses.reduce((max, e) => Math.max(max, e.id), 0) + 1;
    let expense;
    try {
        expense = createExpense(
            {
                amount: amountInput.value,
                category: categorySelect.value,
                note: noteInput.value,
                date: dateInput.value,
            },
            id
        );
    } catch (error) {
        errorEl.textContent = error.message;
        return;
    }
    expenses.push(expense);
    saveExpenses();
    amountInput.value = "";
    noteInput.value = "";
    errorEl.textContent = "";
    amountInput.focus();
    render();
});

monthInput.addEventListener("change", render);

document.getElementById("clear-month").addEventListener("click", () => {
    monthInput.value = "";
    render();
});

document.getElementById("export-csv").addEventListener("click", () => {
    const items = filterByMonth(expenses, monthInput.value);
    if (items.length === 0) return;
    const blob = new Blob(["\ufeff" + toCsv(items)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = monthInput.value ? `chi-tieu-${monthInput.value}.csv` : "chi-tieu.csv";
    link.click();
    URL.revokeObjectURL(url);
});

render();
