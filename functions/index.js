require("dotenv").config();

const {onRequest} = require("firebase-functions/https");
const logger = require("firebase-functions/logger");

const {MercadoPagoConfig, Payment} = require("mercadopago");

const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN,
});

const payment = new Payment(client);

exports.createPixPayment = onRequest(async (req, res) => {
  try {
    const {total, email} = req.body;

    const result = await payment.create({
      body: {
        transaction_amount: Number(total),
        description: "PaperArts Compra",
        payment_method_id: "pix",
        payer: {
          email: email || "cliente@email.com",
        },
      },
    });

    const qr =
      result.point_of_interaction.transaction_data.qr_code;

    const qrBase64 =
      result.point_of_interaction.transaction_data.qr_code_base64;

    res.json({
      qr_code: qr,
      qr_code_base64: qrBase64,
      payment_id: result.id,
    });
  } catch (err) {
    logger.error(err);

    res.status(500).json({
      error: err.message,
    });
  }
});
