const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_ADDRESS,
        pass: process.env.EMAIL_PASSWORD
    }
});

async function sendShippingEmail(email, name, orderId) {
    await transporter.sendMail({
        from: process.env.EMAIL_ADDRESS,
        to: email,
        subject: `Order #${orderId} Has Shipped`,
        text: `Hello ${name},

Your order #${orderId} has been shipped!

Thank you for shopping with Elgin+1 Store.`
    });
}
async function sendPaymentConfirmationEmail(email, name, orderId, authorizationNumber) {
    await transporter.sendMail({
        from: process.env.EMAIL_ADDRESS,
        to: email,
        subject: `Payment Confirmation for Order #${orderId}`,
        text: `Hello ${name},

Your payment for order #${orderId} has been confirmed!
Confirmation Number: ${authorizationNumber}

Thank you for shopping with Elgin+1.`
    });
}
module.exports = { sendShippingEmail, sendPaymentConfirmationEmail };