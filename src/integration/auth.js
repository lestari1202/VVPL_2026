export function validateToken(token) {
  if (!token || typeof token !== "object") {
    return {
      ok: false,
      code: "INVALID_TOKEN",
    };
  }

  if (token.aud !== "portal-krs") {
    return {
      ok: false,
      code: "INVALID_AUDIENCE",
    };
  }

  if (!token.exp || token.exp <= Date.now()) {
    return {
      ok: false,
      code: "TOKEN_EXPIRED",
    };
  }

  if (!token.studentId) {
    return {
      ok: false,
      code: "MISSING_STUDENT_ID",
    };
  }

  return {
    ok: true,
    studentId: token.studentId,
  };
}
