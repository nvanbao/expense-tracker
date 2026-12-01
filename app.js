const STORAGE_KEY = "expense-tracker-data";

const form = document.getElementById("expense-form");
const amountInput = document.getElementById("amount");
const categorySelect = document.getElementById("category");
const noteInput = document.getElementById("note");
const dateInput = document.getElementById("date");
const errorEl = document.getElementById("form-error");
const listEl = document.getElementById("expense-list");
const emptyEl = document.getElementById("empty");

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

function render() {
    const items = sortNewestFirst(expenses);
    listEl.innerHTML = "";
    emptyEl.hidden = items.length > 0;
    items.forEach((e) => {
        const li = document.createElement("li");
        li.textContent = `${e.date} · ${e.category} · ${formatVND(e.amount)}` + (e.note ? ` · ${e.note}` : "");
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

render();
