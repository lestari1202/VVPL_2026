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

test("UT03 - key sama tetapi classId berbeda menghasilkan conflict", async () => {
  const ports = createTestPorts();

  const first = await submitEnrollment(validRequest(), ports);

  const second = await submitEnrollment(
    validRequest({
      classId: "KLS002",
    }),
    ports,
  );

  assert.equal(first.code, "OK");

  assert.equal(second.code, "IDEMPOTENCY_CONFLICT");

  assert.equal(ports.enrollment.records.length, 1);

  assert.equal(ports.enrollment.records[0].classId, "KLS001");

  assert.equal(ports.seat.getSeats("KLS001"), 0);

  assert.equal(ports.seat.getSeats("KLS002"), 1);

  assert.equal(ports.idempotency.completeCalls, 1);

  assert.equal(ports.idempotency.abortCalls, 0);
});

test("UT04 - kelas penuh tidak membuat enrollment", async () => {
  const ports = createTestPorts();

  ports.seat.setSeats("KLS001", 0);

  const result = await submitEnrollment(validRequest(), ports);

  assert.equal(result.code, "CLASS_FULL");

  assert.equal(ports.enrollment.records.length, 0);
  assert.equal(ports.seat.getSeats("KLS001"), 0);
  assert.equal(ports.seat.reserveCalls, 1);
  assert.equal(ports.idempotency.completeCalls, 0);
  assert.equal(ports.idempotency.abortCalls, 1);
});

test("UT05 - save gagal setelah reservasi melepas kursi sekali dan membersihkan klaim", async () => {
  const ports = createTestPorts();

  ports.enrollment.failNextSave = true;

  const result = await submitEnrollment(validRequest(), ports);

  assert.equal(result.code, "SAVE_FAILED");

  assert.equal(ports.enrollment.records.length, 0);
  assert.equal(ports.seat.getSeats("KLS001"), 1);
  assert.equal(ports.seat.reserveCalls, 1);
  assert.equal(ports.seat.releaseCalls, 1);
  assert.equal(ports.idempotency.completeCalls, 0);
  assert.equal(ports.idempotency.abortCalls, 1);
  assert.equal(ports.idempotency.claims.size, 0);
});

test("UT06 - retry setelah save gagal dapat berhasil", async () => {
  const ports = createTestPorts();

  ports.enrollment.failNextSave = true;

  const first = await submitEnrollment(validRequest(), ports);

  const second = await submitEnrollment(validRequest(), ports);

  assert.equal(first.code, "SAVE_FAILED");

  assert.equal(second.code, "OK");
  assert.ok(second.enrollmentId);

  assert.equal(ports.enrollment.records.length, 1);
  assert.equal(ports.seat.getSeats("KLS001"), 0);

  assert.equal(ports.seat.reserveCalls, 2);
  assert.equal(ports.seat.releaseCalls, 1);

  assert.equal(ports.idempotency.abortCalls, 1);
  assert.equal(ports.idempotency.completeCalls, 1);
});

test("UT07 - key panjang 15 ditolak tanpa mutasi", async () => {
  const ports = createTestPorts();

  const result = await submitEnrollment(
    validRequest({
      idempotencyKey: "abcdefghijklmno",
    }),
    ports,
  );

  assert.equal(result.code, "INVALID_KEY");

  assert.equal(ports.enrollment.records.length, 0);
  assert.equal(ports.seat.reserveCalls, 0);
  assert.equal(ports.idempotency.reserveCalls, 0);
  assert.equal(ports.idempotency.completeCalls, 0);
  assert.equal(ports.idempotency.abortCalls, 0);
});

test("UT08 - key panjang 16 diterima", async () => {
  const ports = createTestPorts();

  const result = await submitEnrollment(
    validRequest({
      idempotencyKey: "abcdefghijklmnop",
    }),
    ports,
  );

  assert.equal(result.code, "OK");
  assert.ok(result.enrollmentId);

  assert.equal(ports.enrollment.records.length, 1);
  assert.equal(ports.seat.getSeats("KLS001"), 0);
});

test("UT09 - key panjang 64 diterima", async () => {
  const ports = createTestPorts();

  const result = await submitEnrollment(
    validRequest({
      idempotencyKey: "a".repeat(64),
    }),
    ports,
  );

  assert.equal(result.code, "OK");
  assert.ok(result.enrollmentId);

  assert.equal(ports.enrollment.records.length, 1);
  assert.equal(ports.seat.getSeats("KLS001"), 0);
});

test("UT10 - key panjang 65 ditolak tanpa mutasi", async () => {
  const ports = createTestPorts();

  const result = await submitEnrollment(
    validRequest({
      idempotencyKey: "a".repeat(65),
    }),
    ports,
  );

  assert.equal(result.code, "INVALID_KEY");

  assert.equal(ports.enrollment.records.length, 0);
  assert.equal(ports.seat.reserveCalls, 0);
  assert.equal(ports.idempotency.reserveCalls, 0);
  assert.equal(ports.idempotency.completeCalls, 0);
  assert.equal(ports.idempotency.abortCalls, 0);
});

test("UT11 - key sama pada scope mahasiswa berbeda tidak saling mengambil hasil", async () => {
  const ports = createTestPorts();

  const first = await submitEnrollment(
    validRequest({
      studentId: "MHS001",
      classId: "KLS001",
      idempotencyKey: "abcdefghijklmnop",
    }),
    ports,
  );

  const second = await submitEnrollment(
    validRequest({
      studentId: "MHS002",
      classId: "KLS002",
      idempotencyKey: "abcdefghijklmnop",
    }),
    ports,
  );

  assert.equal(first.code, "OK");
  assert.equal(second.code, "OK");

  assert.notEqual(second.enrollmentId, first.enrollmentId);

  assert.equal(ports.enrollment.records.length, 2);

  assert.equal(ports.seat.getSeats("KLS001"), 0);
  assert.equal(ports.seat.getSeats("KLS002"), 0);

  assert.equal(ports.idempotency.completeCalls, 2);
});

test("UT12 - replay mengembalikan hasil pertama walaupun kursi sekarang penuh", async () => {
  const ports = createTestPorts();

  const first = await submitEnrollment(validRequest(), ports);

  ports.seat.setSeats("KLS001", 0);

  const second = await submitEnrollment(validRequest(), ports);

  assert.equal(first.code, "OK");
  assert.equal(second.code, "OK");

  assert.equal(second.enrollmentId, first.enrollmentId);

  assert.equal(ports.enrollment.records.length, 1);

  assert.equal(ports.seat.reserveCalls, 1);

  assert.equal(ports.idempotency.completeCalls, 1);
});
