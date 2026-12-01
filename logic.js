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

if (typeof module !== "undefined" && module.exports) {
    module.exports = { parseAmount };
}
