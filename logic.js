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

if (typeof module !== "undefined" && module.exports) {
    module.exports = { CATEGORIES, parseAmount, formatVND, isValidDate, createExpense };
}
