import test from "node:test";
import assert from "node:assert/strict";

import { submitEnrollment } from "../src/enrollment.js";
import { createTestPorts } from "../src/doubles.js";

function validRequest(overrides = {}) {
  return {
    studentId: "MHS001",
    classId: "KLS001",
    term: "2026-GANJIL",
    idempotencyKey: "abcdefghijklmnop",
    ...overrides,
  };
}

test("UT01 - key baru dan kursi tersedia menghasilkan enrollment", async () => {
  const ports = createTestPorts();

  const result = await submitEnrollment(validRequest(), ports);

  assert.equal(result.code, "OK");
  assert.ok(result.enrollmentId);

  assert.equal(ports.enrollment.records.length, 1);
  assert.equal(ports.seat.getSeats("KLS001"), 0);
  assert.equal(ports.idempotency.completeCalls, 1);
});

test("UT02 - replay key dan payload sama mengembalikan hasil pertama tanpa efek tambahan", async () => {
  const ports = createTestPorts();

  const first = await submitEnrollment(validRequest(), ports);

  const second = await submitEnrollment(validRequest(), ports);

  assert.equal(first.code, "OK");

  assert.equal(second.code, "OK");

  assert.equal(second.enrollmentId, first.enrollmentId);

  assert.equal(ports.enrollment.records.length, 1);

  assert.equal(ports.seat.reserveCalls, 1);

  assert.equal(ports.idempotency.completeCalls, 1);
});
