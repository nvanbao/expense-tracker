const CATEGORIES = ["Ăn uống", "Đi lại", "Học tập", "Giải trí", "Khác"];

function parseAmount(input) {
    if (typeof input === "number") {
        return Number.isInteger(input) && input > 0 ? input : null;
    }
    if (typeof input !== "string") return null;
    const text = input.trim().toLowerCase().replace(/\s+/g, "");
    const suffix = text.match(/(k|tr)$/);
    let value;
    if (suffix) {
        const number = text.slice(0, -suffix[1].length).replace(",", ".");
        if (!/^\d+(\.\d+)?$/.test(number)) return null;
        value = Math.round(parseFloat(number) * (suffix[1] === "k" ? 1000 : 1000000));
    } else if (/^\d+$/.test(text)) {
        value = parseInt(text, 10);
    } else if (/^\d{1,3}([.,]\d{3})+$/.test(text)) {
        value = parseInt(text.replace(/[.,]/g, ""), 10);
    } else {
        return null;
    }
    return value > 0 && Number.isSafeInteger(value) ? value : null;
}

function formatVND(amount) {
    return new Intl.NumberFormat("vi-VN").format(amount) + " ₫";
}

function isValidDate(text) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    if (!match) return false;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

function createExpense({ amount, category, note, date }, id) {
    const value = parseAmount(amount);
    if (value === null) throw new Error("Số tiền không hợp lệ");
    if (!CATEGORIES.includes(category)) throw new Error("Danh mục không hợp lệ");
    if (!isValidDate(date)) throw new Error("Ngày không hợp lệ");
    return { id, amount: value, category, note: (note || "").trim(), date };
}

function updateExpense(expenses, id, fields) {
    const index = expenses.findIndex((e) => e.id === id);
    if (index === -1) throw new Error("Không tìm thấy khoản chi");
    const updated = createExpense(fields, id);
    const next = expenses.slice();
    next[index] = updated;
    return next;
}

function sortNewestFirst(expenses) {
    return expenses.slice().sort((a, b) => {
        if (a.date !== b.date) return a.date < b.date ? 1 : -1;
        return b.id - a.id;
    });
}

function sortExpenses(expenses, mode = "newest") {
    if (mode === "oldest") {
        return expenses.slice().sort((a, b) => {
            if (a.date !== b.date) return a.date < b.date ? -1 : 1;
            return a.id - b.id;
        });
    }
    if (mode === "amount_desc") {
        return sortNewestFirst(expenses).sort((a, b) => b.amount - a.amount);
    }
    if (mode === "amount_asc") {
        return sortNewestFirst(expenses).sort((a, b) => a.amount - b.amount);
    }
    return sortNewestFirst(expenses);
}

function filterByMonth(expenses, month) {
    if (!month) return expenses.slice();
    return expenses.filter((e) => e.date.startsWith(month + "-"));
}

function filterExpenses(expenses, { month = "", category = "", query = "" } = {}) {
    const q = query.trim().toLowerCase();
    return filterByMonth(expenses, month).filter((e) => {
        if (category && e.category !== category) return false;
        if (q && !e.note.toLowerCase().includes(q) && !e.category.toLowerCase().includes(q)) return false;
        return true;
    });
}

function totalAmount(expenses) {
    return expenses.reduce((sum, e) => sum + e.amount, 0);
}

function topExpense(expenses) {
    if (!expenses.length) return null;
    return expenses.reduce((best, cur) => (cur.amount > best.amount ? cur : best), expenses[0]);
}

function dailyAverage(expenses) {
    if (!expenses.length) return 0;
    const activeDays = new Set(expenses.map((e) => e.date)).size;
    return Math.round(totalAmount(expenses) / activeDays);
}

function monthlyTotals(expenses) {
    const groups = {};
    expenses.forEach((e) => {
        const month = e.date.slice(0, 7);
        if (!groups[month]) groups[month] = { month, total: 0, count: 0 };
        groups[month].total += e.amount;
        groups[month].count += 1;
    });
    return Object.values(groups).sort((a, b) => (a.month < b.month ? 1 : -1));
}

function budgetStatus(spent, budget) {
    if (!Number.isInteger(budget) || budget <= 0) return null;
    const percent = Math.round((spent * 100) / budget);
    const remaining = budget - spent;
    let status = "ok";
    if (spent > budget) status = "exceeded";
    else if (percent >= 80) status = "warning";
    return { budget, spent, remaining, percent, status };
}

function totalsByCategory(expenses) {
    const totals = {};
    expenses.forEach((e) => {
        totals[e.category] = (totals[e.category] || 0) + e.amount;
    });
    const grand = totalAmount(expenses);
    return Object.keys(totals)
        .map((category) => ({
            category,
            total: totals[category],
            percent: Math.round((totals[category] * 100) / grand),
        }))
        .sort((a, b) => b.total - a.total || a.category.localeCompare(b.category));
}

function csvCell(value) {
    const text = String(value);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function toCsv(expenses) {
    const rows = [["date", "category", "amount", "note"]];
    sortNewestFirst(expenses).forEach((e) => {
        rows.push([e.date, e.category, e.amount, e.note]);
    });
    return rows.map((row) => row.map(csvCell).join(",")).join("\n");
}

function validateImportedExpenses(raw) {
    if (!Array.isArray(raw)) throw new Error("Dữ liệu sao lưu phải là một mảng JSON");
    return raw.map((item, idx) => {
        if (!item || typeof item !== "object") {
            throw new Error(`Khoản chi #${idx + 1} không hợp lệ`);
        }
        return createExpense(
            {
                amount: item.amount,
                category: item.category,
                note: item.note,
                date: item.date,
            },
            idx + 1
        );
    });
}

function categoryCount(expenses) {
    const counts = {};
    expenses.forEach((e) => {
        counts[e.category] = (counts[e.category] || 0) + 1;
    });
    return counts;
}

function averagePerExpense(expenses) {
    if (!expenses.length) return 0;
    return Math.round(totalAmount(expenses) / expenses.length);
}

function largestCategory(expenses) {
    const rows = totalsByCategory(expenses);
    return rows.length ? rows[0] : null;
}

function spendingDaysCount(expenses) {
    return new Set(expenses.map((e) => e.date)).size;
}

function filterByDateRange(expenses, startDate, endDate) {
    return expenses.filter((e) => {
        if (startDate && e.date < startDate) return false;
        if (endDate && e.date > endDate) return false;
        return true;
    });
}

function minExpense(expenses) {
    if (!expenses.length) return null;
    return expenses.reduce((min, e) => (e.amount < min.amount ? e : min), expenses[0]);
}

function maxExpenseDay(expenses) {
    if (!expenses.length) return null;
    const byDay = {};
    expenses.forEach((e) => {
        byDay[e.date] = (byDay[e.date] || 0) + e.amount;
    });
    const bestDate = Object.keys(byDay).sort((a, b) => byDay[b] - byDay[a] || b.localeCompare(a))[0];
    return { date: bestDate, total: byDay[bestDate] };
}

function medianExpense(expenses) {
    if (!expenses.length) return 0;
    const sorted = expenses.map((e) => e.amount).sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    if (sorted.length % 2 === 1) return sorted[mid];
    return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

function averageByCategory(expenses) {
    const totals = totalsByCategory(expenses);
    const counts = categoryCount(expenses);
    return totals.map((row) => ({
        category: row.category,
        average: Math.round(row.total / counts[row.category]),
    }));
}

function expensesInMonthCount(expenses, month) {
    return filterByMonth(expenses, month).length;
}

function categoryShare(expenses, category) {
    const grand = totalAmount(expenses);
    if (!grand) return 0;
    const catTotal = totalAmount(expenses.filter((e) => e.category === category));
    return Math.round((catTotal * 100) / grand);
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = {
        CATEGORIES,
        parseAmount,
        formatVND,
        isValidDate,
        createExpense,
        updateExpense,
        sortNewestFirst,
        sortExpenses,
        filterByMonth,
        filterExpenses,
        totalAmount,
        topExpense,
        dailyAverage,
        monthlyTotals,
        budgetStatus,
        totalsByCategory,
        categoryCount,
        averagePerExpense,
        largestCategory,
        spendingDaysCount,
        filterByDateRange,
        minExpense,
        maxExpenseDay,
        medianExpense,
        averageByCategory,
        expensesInMonthCount,
        categoryShare,
        toCsv,
        validateImportedExpenses,
    };
}
