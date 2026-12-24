import test from "node:test";
import assert from "node:assert/strict";

import { validateToken } from "../src/integration/auth.js";
import { CatalogAdapter } from "../src/integration/catalog.js";
import { PaymentAdapter } from "../src/integration/payment.js";
import { EnrollmentDB } from "../src/integration/enrollment-db.js";
import { NotificationService } from "../src/integration/notification.js";
import { EnrollmentService } from "../src/integration/enrollment-service.js";

function createSystem({
  catalogResponse = {
    capacity: 1,
  },
  paymentStatus = "PAID",
  paymentDelayMs = 0,
} = {}) {
  const catalog = new CatalogAdapter(catalogResponse);

  const payment = new PaymentAdapter({
    status: paymentStatus,
    delayMs: paymentDelayMs,
  });

  const db = new EnrollmentDB();

  const notification = new NotificationService();

  const service = new EnrollmentService({
    auth: validateToken,
    catalog,
    payment,
    db,
    notification,
  });

  return {
    service,
    catalog,
    payment,
    db,
    notification,
  };
}

function validToken() {
  return {
    aud: "portal-krs",
    exp: Date.now() + 60_000,
    studentId: "MHS001",
  };
}

function validRequest(overrides = {}) {
  return {
    studentId: "MHS001",
    classId: "KLS001",
    term: "2026-GANJIL",
    token: validToken(),
    ...overrides,
  };
}

function printTrace(testId, result) {
  console.log(`\n=== DYNAMIC TRACE ${testId} ===`);
  console.log(`correlationId: ${result.trace[0]?.correlationId ?? "N/A"}`);

  for (const item of result.trace) {
    console.log(`- ${item.step}`);
  }

  console.log("=============================\n");
}

test("INT01 - jalur normal berhasil", async () => {
  const system = createSystem();

  const result = await system.service.submit(validRequest(), "CORR-INT01");
  printTrace("INT01", result);

  assert.equal(result.code, "CONFIRMED");
  assert.equal(system.db.count(), 1);
  assert.equal(system.service.availableSeats("KLS001"), 0);
  assert.equal(system.notification.count(), 1);
});

test("INT02 - payment timeout dapat dicoba kembali", async () => {
  const system = createSystem({
    paymentDelayMs: 2100,
  });

  const result = await system.service.submit(validRequest(), "CORR-INT02");
  printTrace("INT02", result);

  assert.equal(result.code, "PENDING_REVIEW");

  assert.equal(result.retryable, true);

  assert.equal(system.db.count(), 0);

  assert.equal(system.service.availableSeats("KLS001"), 1);

  assert.equal(system.notification.count(), 0);
});

test("INT03 - catalog seatCapacity tanpa capacity dihentikan", async () => {
  const system = createSystem({
    catalogResponse: {
      seatCapacity: 1,
    },
  });

  const result = await system.service.submit(validRequest(), "CORR-INT03");
  printTrace("INT03", result);

  assert.equal(result.code, "CONTRACT_ERROR");

  assert.equal(system.db.count(), 0);

  assert.equal(system.service.availableSeats("KLS001"), 1);

  assert.equal(system.notification.count(), 0);
});

test("INT04 - event EnrollmentConfirmed yang sama hanya mengirim satu notifikasi", async () => {
  const system = createSystem();

  const result = await system.service.submit(validRequest(), "CORR-INT04");
  printTrace("INT04", result);

  assert.equal(result.code, "CONFIRMED");

  const event = result.trace.find((item) => item.step === "ENROLLMENT_SAVED");

  assert.ok(event);

  const duplicateEvent = {
    eventId: `EnrollmentConfirmed-${result.enrollmentId}`,
    correlationId: "CORR-INT04",
    type: "EnrollmentConfirmed",
    enrollmentId: result.enrollmentId,
    studentId: "MHS001",
  };

  await system.notification.publish(duplicateEvent);

  assert.equal(system.notification.count(), 1);
});

test("INT05 - save gagal setelah reservasi melakukan rollback", async () => {
  const system = createSystem();

  system.db.failSave = true;

  assert.equal(system.service.availableSeats("KLS001"), 1);

  const result = await system.service.submit(validRequest(), "CORR-INT05");
  printTrace("INT05", result);

  assert.equal(result.code, "SAVE_FAILED");

  assert.equal(system.service.availableSeats("KLS001"), 1);

  assert.equal(system.db.count(), 0);

  assert.equal(system.notification.count(), 0);
});
