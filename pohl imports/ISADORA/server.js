const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const { MercadoPagoConfig, Payment } = require("mercadopago");

const app = express();
const PORT = 3000;

const client = new MercadoPagoConfig({
  accessToken: "APP_USR-5958978406813068-021414-b22524d40e8cf3a40500857c2499d884-3203099655"
});

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname));

app.post("/create_preference", async (req, res) => {
  try {
    const payment = new Payment(client);
    let body;

    if (req.body.token) {
      body = {
        transaction_amount: Number(req.body.transaction_amount),
        token: req.body.token,
        description: "Compra Pohl Imports",
        installments: req.body.installments,
        payment_method_id: req.body.payment_method_id,
        issuer_id: req.body.issuer_id,
        payer: {
          email: req.body.payer.email,
          identification: req.body.payer.identification
        }
      };
    } else {
      const expiration = new Date();
      expiration.setMinutes(expiration.getMinutes() + 30);
      body = {
        transaction_amount: Number(req.body.items[0].unit_price),
        description: "Compra Pohl Imports",
        payment_method_id: "pix",
        date_of_expiration: expiration.toISOString(),
        payer: {
          email: req.body.payer.email,
          identification: {
            type: req.body.payer.identification.type,
            number: req.body.payer.identification.number
          }
        }
      };
    }

    const response = await payment.create({ body });
    const data = JSON.parse(JSON.stringify(response));
    console.log("Status:", data.status);
    res.json(data);

  } catch (error) {
    console.error("ERRO:", error.message);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log("Servidor rodando na porta 3000");
});
