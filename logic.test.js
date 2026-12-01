const test = require("node:test");
const assert = require("node:assert/strict");

const { parseAmount, formatVND, isValidDate, createExpense } = require("./logic.js");

test("parseAmount: số nguyên thường", () => {
    assert.equal(parseAmount("50000"), 50000);
    assert.equal(parseAmount(" 12000 "), 12000);
});

test("parseAmount: dấu chấm hoặc phẩy ngăn cách hàng nghìn", () => {
    assert.equal(parseAmount("12.500"), 12500);
    assert.equal(parseAmount("1,200,000"), 1200000);
    assert.equal(parseAmount("1.200.000"), 1200000);
});

test("parseAmount: hậu tố k và tr", () => {
    assert.equal(parseAmount("50k"), 50000);
    assert.equal(parseAmount("50K"), 50000);
    assert.equal(parseAmount("2tr"), 2000000);
    assert.equal(parseAmount("1,5tr"), 1500000);
    assert.equal(parseAmount("2.5k"), 2500);
});

test("parseAmount: nhận số nguyên dương", () => {
    assert.equal(parseAmount(35000), 35000);
});

test("parseAmount: giá trị không hợp lệ trả về null", () => {
    for (const bad of ["", "abc", "0", "-5000", "12.5", "1..000", "5kk", "k", "12 abc", null, undefined, 0, -3, 1.5, NaN, {}]) {
        assert.equal(parseAmount(bad), null, `đáng lẽ null: ${String(bad)}`);
    }
});

test("formatVND: ngăn cách hàng nghìn bằng dấu chấm", () => {
    assert.equal(formatVND(0), "0 ₫");
    assert.equal(formatVND(12500), "12.500 ₫");
    assert.equal(formatVND(1500000), "1.500.000 ₫");
});

test("isValidDate: chỉ nhận ngày có thật", () => {
    assert.equal(isValidDate("2026-12-01"), true);
    assert.equal(isValidDate("2028-02-29"), true);
    assert.equal(isValidDate("2027-02-29"), false);
    assert.equal(isValidDate("2026-13-01"), false);
    assert.equal(isValidDate("2026-02-30"), false);
    assert.equal(isValidDate("01/12/2026"), false);
    assert.equal(isValidDate(""), false);
});

test("createExpense: tạo khoản chi hợp lệ", () => {
    const expense = createExpense(
        { amount: "50k", category: "Ăn uống", note: "  Cơm trưa  ", date: "2026-12-01" },
        7
    );
    assert.deepEqual(expense, {
        id: 7,
        amount: 50000,
        category: "Ăn uống",
        note: "Cơm trưa",
        date: "2026-12-01",
    });
});

test("createExpense: ghi chú có thể để trống", () => {
    const expense = createExpense({ amount: 1000, category: "Khác", date: "2026-12-01" }, 1);
    assert.equal(expense.note, "");
});

test("createExpense: báo lỗi khi dữ liệu không hợp lệ", () => {
    const base = { amount: "10k", category: "Khác", note: "", date: "2026-12-01" };
    assert.throws(() => createExpense({ ...base, amount: "abc" }, 1), /Số tiền/);
    assert.throws(() => createExpense({ ...base, category: "Bay lắc" }, 1), /Danh mục/);
    assert.throws(() => createExpense({ ...base, date: "2026-02-30" }, 1), /Ngày/);
});
