
import "dotenv/config";
import { createHmac, randomUUID } from "node:crypto";

const secret = process.env.PAYMENT_WEBHOOK_SECRET;
const paymentId = Number(process.argv[2] || 1);

if (!secret) {
  console.error("PAYMENT_WEBHOOK_SECRET is missing from .env");
  process.exit(1);
}

if (!Number.isInteger(paymentId) || paymentId <= 0) {
  console.error("Provide a valid payment ID.");
  process.exit(1);
}

const eventId = `evt_${randomUUID()}`;

const payload = {
  eventId,
  paymentId,
  status: "SUCCESS",
};

const rawBody = JSON.stringify(payload);

const signature = createHmac("sha256", secret)
  .update(rawBody)
  .digest("hex");

async function sendEvent(label, requestSignature) {
  const response = await fetch(
    "http://localhost:3000/api/webhook/payment-success",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-payment-signature": requestSignature,
      },
      body: rawBody,
    }
  );

  const result = await response.json();

  console.log(`\n${label}`);
  console.log("HTTP status:", response.status);
  console.log(result);
}

console.log("Testing payment ID:", paymentId);

await sendEvent("1. Valid payment event", signature);

await sendEvent("2. Duplicate payment event", signature);

await sendEvent("3. Invalid signature", "0".repeat(64));

