export class FakeIdempotency {
  constructor() {
    this.records = new Map();
    this.claims = new Map();
    this.reserveCalls = 0;
    this.completeCalls = 0;
    this.abortCalls = 0;
  }

  key(scope, key) {
    return `${scope}|${key}`;
  }

  async find(scope, key) {
    const id = this.key(scope, key);

    if (this.records.has(id)) {
      return this.records.get(id);
    }

    return null;
  }

  async reserve(scope, key, fingerprint) {
    this.reserveCalls++;

    const id = this.key(scope, key);

    if (this.records.has(id)) {
      const existing = this.records.get(id);

      if (existing.fingerprint === fingerprint) {
        return {
          conflict: false,
          existingResult: existing.result,
        };
      }

      return {
        conflict: true,
      };
    }

    if (this.claims.has(id)) {
      return {
        conflict: true,
      };
    }

    const token = `TOKEN-${this.reserveCalls}`;

    this.claims.set(id, {
      token,
      fingerprint,
    });

    return {
      conflict: false,
      token,
    };
  }

  async complete(token, result) {
    this.completeCalls++;

    for (const [id, claim] of this.claims.entries()) {
      if (claim.token === token) {
        this.records.set(id, {
          fingerprint: claim.fingerprint,
          result,
        });

        this.claims.delete(id);
        return;
      }
    }

    throw new Error("Token tidak ditemukan");
  }

  async abort(token) {
    this.abortCalls++;

    for (const [id, claim] of this.claims.entries()) {
      if (claim.token === token) {
        this.claims.delete(id);
        return;
      }
    }
  }
}

export class FakeSeat {
  constructor(initialSeats = 1) {
    this.seats = new Map();
    this.defaultSeats = initialSeats;
    this.reserveCalls = 0;
    this.releaseCalls = 0;
  }

  setSeats(classId, count) {
    this.seats.set(classId, count);
  }

  getSeats(classId) {
    return this.seats.has(classId)
      ? this.seats.get(classId)
      : this.defaultSeats;
  }

  async tryReserve(classId) {
    this.reserveCalls++;

    const available = this.getSeats(classId);

    if (available <= 0) {
      return null;
    }

    this.seats.set(classId, available - 1);

    return {
      classId,
      reservationId: `RES-${this.reserveCalls}`,
    };
  }

  async release(reservation) {
    this.releaseCalls++;

    const current = this.getSeats(reservation.classId);

    this.seats.set(reservation.classId, current + 1);
  }
}

export class FakeEnrollment {
  constructor() {
    this.records = [];
    this.saveCalls = 0;
    this.failNextSave = false;
  }

  async save(record) {
    this.saveCalls++;

    if (this.failNextSave) {
      this.failNextSave = false;
      throw new Error("Simulated save failure");
    }

    const enrollmentId = `ENR-${this.records.length + 1}`;

    const saved = {
      ...record,
      enrollmentId,
    };

    this.records.push(saved);

    return saved;
  }
}

export function createTestPorts(options = {}) {
  const idempotency = options.idempotency ?? new FakeIdempotency();

  const seat = options.seat ?? new FakeSeat(1);

  const enrollment = options.enrollment ?? new FakeEnrollment();

  return {
    idempotency,
    seat,
    enrollment,
  };
}
