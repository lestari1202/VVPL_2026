function isValidIdempotencyKey(idempotencyKey) {
  return (
    typeof idempotencyKey === "string" &&
    idempotencyKey.length >= 16 &&
    idempotencyKey.length <= 64
  );
}

function createFingerprint({ studentId, classId, term }) {
  return JSON.stringify([studentId, classId, term]);
}

function createScope({ studentId, term }) {
  return `${studentId}|${term}`;
}

export async function submitEnrollment(request, ports) {
  const { studentId, classId, term, idempotencyKey } = request;

  if (!isValidIdempotencyKey(idempotencyKey)) {
    return {
      code: "INVALID_KEY",
    };
  }

  const scope = createScope({
    studentId,
    term,
  });

  const fingerprint = createFingerprint({
    studentId,
    classId,
    term,
  });

  const existing = await ports.idempotency.find(scope, idempotencyKey);

  if (existing) {
    if (existing.fingerprint === fingerprint) {
      return existing.result;
    }

    return {
      code: "IDEMPOTENCY_CONFLICT",
    };
  }

  const claim = await ports.idempotency.reserve(
    scope,
    idempotencyKey,
    fingerprint,
  );

  if (claim.conflict) {
    return {
      code: "IDEMPOTENCY_CONFLICT",
    };
  }

  const reservation = await ports.seat.tryReserve(classId);

  if (!reservation) {
    await ports.idempotency.abort(claim.token);

    return {
      code: "CLASS_FULL",
    };
  }

  try {
    const saved = await ports.enrollment.save({
      studentId,
      classId,
      term,
    });

    const result = {
      code: "OK",
      enrollmentId: saved.enrollmentId,
    };

    await ports.idempotency.complete(claim.token, result);

    return result;
  } catch (error) {
    await ports.seat.release(reservation);
    await ports.idempotency.abort(claim.token);

    return {
      code: "SAVE_FAILED",
    };
  }
}
