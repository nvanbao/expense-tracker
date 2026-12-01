const test = require("node:test");
const assert = require("node:assert/strict");

const { parseAmount } = require("./logic.js");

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
