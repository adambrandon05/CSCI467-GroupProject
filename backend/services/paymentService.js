const { randomUUID } = require('crypto');

// Simulate credit card authorization
function authorizePayment(cardNumber, expiration, cvv, amount) {
    const number = String(cardNumber || '').replace(/[\s-]/g, '');
    const today = new Date();

    // Check card number
    if (!/^\d{16}$/.test(number)) {
        throw new Error('Invalid credit card number');
    }

    // Check expiration format
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiration)) {
        throw new Error('Invalid expiration date');
    }

    const [month, year] = expiration.split('/');
    const expirationMonth = Number(month);
    const expirationYear = Number('20' + year);

    // Check if card is expired
    if (expirationYear < today.getFullYear() ||
        (expirationYear === today.getFullYear() &&
         expirationMonth < today.getMonth() + 1)) {
        throw new Error('Credit card is expired');
    }

    if (expirationYear > today.getFullYear() + 20) {
        throw new Error('Invalid expiration year');
    }

    // Check CVV
    if (!/^\d{3,4}$/.test(String(cvv || ''))) {
        throw new Error('Invalid CVV');
    }

    // Check purchase amount
    if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error('Invalid payment amount');
    }

    // Generate authorization number
    return randomUUID();
}

module.exports = { authorizePayment };