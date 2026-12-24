const test = require("node:test");
const assert = require("node:assert/strict");

const {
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
} = require("./logic.js");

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

const SAMPLE = [
    { id: 1, amount: 50000, category: "Ăn uống", note: "Cơm", date: "2026-11-30" },
    { id: 2, amount: 30000, category: "Đi lại", note: "Xăng", date: "2026-12-01" },
    { id: 3, amount: 70000, category: "Ăn uống", note: "Trà sữa, bánh", date: "2026-12-01" },
    { id: 4, amount: 200000, category: "Học tập", note: 'Sách "Python"', date: "2026-12-05" },
];

test("sortNewestFirst: ngày mới trước, cùng ngày thì id lớn trước, không đổi mảng gốc", () => {
    const before = SAMPLE.map((e) => e.id);
    assert.deepEqual(sortNewestFirst(SAMPLE).map((e) => e.id), [4, 3, 2, 1]);
    assert.deepEqual(SAMPLE.map((e) => e.id), before);
});

test("filterByMonth: lọc theo tháng, bỏ trống thì lấy tất cả", () => {
    assert.deepEqual(filterByMonth(SAMPLE, "2026-12").map((e) => e.id), [2, 3, 4]);
    assert.deepEqual(filterByMonth(SAMPLE, "2026-11").map((e) => e.id), [1]);
    assert.equal(filterByMonth(SAMPLE, "").length, 4);
    assert.equal(filterByMonth(SAMPLE, "2025-01").length, 0);
});

test("totalAmount: cộng tổng, danh sách rỗng bằng 0", () => {
    assert.equal(totalAmount(SAMPLE), 350000);
    assert.equal(totalAmount([]), 0);
});

test("totalsByCategory: gộp theo danh mục, sắp xếp giảm dần, có phần trăm", () => {
    assert.deepEqual(totalsByCategory(SAMPLE), [
        { category: "Học tập", total: 200000, percent: 57 },
        { category: "Ăn uống", total: 120000, percent: 34 },
        { category: "Đi lại", total: 30000, percent: 9 },
    ]);
    assert.deepEqual(totalsByCategory([]), []);
});

test("toCsv: có tiêu đề, ngày mới trước, escape dấu phẩy và nháy kép", () => {
    const lines = toCsv(SAMPLE).split("\n");
    assert.equal(lines[0], "date,category,amount,note");
    assert.equal(lines[1], '2026-12-05,Học tập,200000,"Sách ""Python"""');
    assert.equal(lines[2], '2026-12-01,Ăn uống,70000,"Trà sữa, bánh"');
    assert.equal(lines.length, 5);
});

test("toCsv: danh sách rỗng chỉ có dòng tiêu đề", () => {
    assert.equal(toCsv([]), "date,category,amount,note");
});

test("updateExpense: cập nhật khoản chi theo id, không đổi mảng gốc", () => {
    const updated = updateExpense(SAMPLE, 2, {
        amount: "45k",
        category: "Đi lại",
        note: "  Đổ xăng A95 ",
        date: "2026-12-02",
    });
    assert.equal(updated[1].amount, 45000);
    assert.equal(updated[1].note, "Đổ xăng A95");
    assert.equal(updated[1].date, "2026-12-02");
    assert.equal(SAMPLE[1].amount, 30000);
});

test("updateExpense: báo lỗi khi id không tồn tại hoặc dữ liệu sai", () => {
    const valid = { amount: "10k", category: "Khác", note: "", date: "2026-12-01" };
    assert.throws(() => updateExpense(SAMPLE, 999, valid), /Không tìm thấy/);
    assert.throws(() => updateExpense(SAMPLE, 1, { ...valid, amount: "abc" }), /Số tiền/);
});

test("budgetStatus: trả về null khi chưa đặt hoặc ngân sách không hợp lệ", () => {
    assert.equal(budgetStatus(100000, null), null);
    assert.equal(budgetStatus(100000, 0), null);
    assert.equal(budgetStatus(100000, -50000), null);
});

test("budgetStatus: trong ngưỡng an toàn, cảnh báo và vượt mức", () => {
    assert.deepEqual(budgetStatus(500000, 1000000), {
        budget: 1000000,
        spent: 500000,
        remaining: 500000,
        percent: 50,
        status: "ok",
    });
    assert.equal(budgetStatus(800000, 1000000).status, "warning");
    assert.deepEqual(budgetStatus(1200000, 1000000), {
        budget: 1000000,
        spent: 1200000,
        remaining: -200000,
        percent: 120,
        status: "exceeded",
    });
});

test("filterExpenses: lọc theo danh mục", () => {
    assert.deepEqual(filterExpenses(SAMPLE, { category: "Ăn uống" }).map((e) => e.id), [1, 3]);
    assert.equal(filterExpenses(SAMPLE, { category: "Giải trí" }).length, 0);
});

test("filterExpenses: tìm kiếm theo từ khóa không phân biệt hoa thường", () => {
    assert.deepEqual(filterExpenses(SAMPLE, { query: "python" }).map((e) => e.id), [4]);
    assert.deepEqual(filterExpenses(SAMPLE, { query: "  SỮA " }).map((e) => e.id), [3]);
});

test("filterExpenses: kết hợp lọc tháng, danh mục và từ khóa", () => {
    assert.deepEqual(
        filterExpenses(SAMPLE, { month: "2026-12", category: "Ăn uống", query: "bánh" }).map((e) => e.id),
        [3]
    );
});

test("topExpense: trả về khoản chi lớn nhất hoặc null khi rỗng", () => {
    assert.equal(topExpense([]), null);
    assert.equal(topExpense(SAMPLE).id, 4);
    assert.equal(topExpense(SAMPLE).amount, 200000);
});

test("dailyAverage: tính trung bình theo số ngày có chi tiêu", () => {
    assert.equal(dailyAverage([]), 0);
    // SAMPLE có 3 ngày khác nhau (30/11, 01/12, 05/12), tổng 350000 => ~116667
    assert.equal(dailyAverage(SAMPLE), 116667);
});

test("validateImportedExpenses: khôi phục danh sách hợp lệ và chuẩn hóa id", () => {
    const imported = validateImportedExpenses([
        { amount: 50000, category: "Ăn uống", note: " Phở ", date: "2026-12-01" },
        { amount: "20k", category: "Đi lại", date: "2026-12-02" },
    ]);
    assert.equal(imported.length, 2);
    assert.deepEqual(imported[0], { id: 1, amount: 50000, category: "Ăn uống", note: "Phở", date: "2026-12-01" });
    assert.equal(imported[1].id, 2);
    assert.equal(imported[1].amount, 20000);
});

test("validateImportedExpenses: từ chối dữ liệu không phải mảng hoặc phần tử sai", () => {
    assert.throws(() => validateImportedExpenses({}), /mảng JSON/);
    assert.throws(() => validateImportedExpenses([{ amount: -5, category: "Khác", date: "2026-12-01" }]), /Số tiền/);
});

test("monthlyTotals: gom tổng theo tháng mới nhất trước", () => {
    assert.deepEqual(monthlyTotals([]), []);
    assert.deepEqual(monthlyTotals(SAMPLE), [
        { month: "2026-12", total: 300000, count: 3 },
        { month: "2026-11", total: 50000, count: 1 },
    ]);
});

test("sortExpenses: sắp xếp theo ngày cũ nhất hoặc theo số tiền", () => {
    assert.deepEqual(sortExpenses(SAMPLE, "oldest").map((e) => e.id), [1, 2, 3, 4]);
    assert.deepEqual(sortExpenses(SAMPLE, "amount_desc").map((e) => e.id), [4, 3, 1, 2]);
    assert.deepEqual(sortExpenses(SAMPLE, "amount_asc").map((e) => e.id), [2, 1, 3, 4]);
    assert.deepEqual(sortExpenses(SAMPLE, "newest").map((e) => e.id), [4, 3, 2, 1]);
});

test("categoryCount: đếm số khoản chi theo từng danh mục", () => {
    assert.deepEqual(categoryCount(SAMPLE), {
        "Ăn uống": 2,
        "Đi lại": 1,
        "Học tập": 1,
    });
    assert.deepEqual(categoryCount([]), {});
});

test("averagePerExpense: tính trung bình mỗi khoản chi, rỗng trả về 0", () => {
    assert.equal(averagePerExpense(SAMPLE), 87500);
    assert.equal(averagePerExpense([]), 0);
});

test("largestCategory: trả về danh mục chi nhiều nhất hoặc null khi rỗng", () => {
    assert.deepEqual(largestCategory(SAMPLE), {
        category: "Học tập",
        total: 200000,
        percent: 57,
    });
    assert.equal(largestCategory([]), null);
});

test("spendingDaysCount: đếm số ngày khác nhau có chi tiêu", () => {
    assert.equal(spendingDaysCount(SAMPLE), 3);
    assert.equal(spendingDaysCount([]), 0);
});

test("filterByDateRange: lọc khoản chi theo khoảng ngày", () => {
    assert.deepEqual(
        filterByDateRange(SAMPLE, "2026-12-01", "2026-12-01").map((e) => e.id),
        [2, 3]
    );
    assert.equal(filterByDateRange(SAMPLE, "2026-12-01", "").length, 3);
    assert.equal(filterByDateRange(SAMPLE, "", "2026-11-30").length, 1);
});

test("minExpense: trả về khoản chi nhỏ nhất hoặc null khi rỗng", () => {
    assert.equal(minExpense(SAMPLE).id, 2);
    assert.equal(minExpense([]), null);
});

test("maxExpenseDay: trả về ngày chi tiêu nhiều nhất hoặc null khi rỗng", () => {
    assert.deepEqual(maxExpenseDay(SAMPLE), { date: "2026-12-05", total: 200000 });
    assert.equal(maxExpenseDay([]), null);
});

test("medianExpense: tính trung vị số tiền chi tiêu", () => {
    assert.equal(medianExpense(SAMPLE), 60000);
    assert.equal(medianExpense([SAMPLE[0]]), 50000);
    assert.equal(medianExpense([]), 0);
});

test("averageByCategory: tính trung bình mỗi khoản chi theo danh mục", () => {
    assert.deepEqual(averageByCategory(SAMPLE), [
        { category: "Học tập", average: 200000 },
        { category: "Ăn uống", average: 60000 },
        { category: "Đi lại", average: 30000 },
    ]);
    assert.deepEqual(averageByCategory([]), []);
});

test("expensesInMonthCount: đếm số khoản chi trong tháng", () => {
    assert.equal(expensesInMonthCount(SAMPLE, "2026-12"), 3);
    assert.equal(expensesInMonthCount(SAMPLE, "2026-11"), 1);
    assert.equal(expensesInMonthCount(SAMPLE, "2025-01"), 0);
});

test("categoryShare: tính phần trăm chi tiêu của một danh mục", () => {
    assert.equal(categoryShare(SAMPLE, "Ăn uống"), 34);
    assert.equal(categoryShare(SAMPLE, "Giải trí"), 0);
    assert.equal(categoryShare([], "Ăn uống"), 0);
});
