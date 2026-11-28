import test from "node:test";
import assert from "node:assert/strict";

import { submitEnrollment } from "../src/enrollment.js";

test("UT01 - key baru dan kursi tersedia menghasilkan enrollment", async () => {
  const result = await submitEnrollment(
    {
      studentId: "MHS001",
      classId: "KLS001",
      term: "2026-GANJIL",
      idempotencyKey: "abcdefghijklmnop",
    },
    {},
  );

  assert.equal(result.code, "OK");
  assert.ok(result.enrollmentId);
});
