export class EnrollmentService {
  constructor({ auth, catalog, payment, db, notification }) {
    this.auth = auth;
    this.catalog = catalog;
    this.payment = payment;
    this.db = db;
    this.notification = notification;

    this.seats = new Map([["KLS001", 1]]);
  }

  availableSeats(classId) {
    return this.seats.get(classId) ?? 0;
  }

  async submit(request, correlationId) {
    const trace = [];

    trace.push({
      correlationId,
      step: "START",
    });

    const authResult = this.auth(request.token);

    if (!authResult.ok) {
      trace.push({
        correlationId,
        step: "AUTH_FAILED",
        code: authResult.code,
      });

      return {
        code: authResult.code,
        trace,
      };
    }

    trace.push({
      correlationId,
      step: "AUTH_OK",
    });

    const catalogData = await this.catalog.getClass(request.classId);

    if (typeof catalogData.capacity !== "number") {
      trace.push({
        correlationId,
        step: "CATALOG_CONTRACT_ERROR",
      });

      return {
        code: "CONTRACT_ERROR",
        trace,
      };
    }

    trace.push({
      correlationId,
      step: "CATALOG_OK",
      capacity: catalogData.capacity,
    });

    const paymentPromise = this.payment.getStatus(request.studentId);

    const timeoutPromise = new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          timeout: true,
        });
      }, 2000);
    });

    const payment = await Promise.race([paymentPromise, timeoutPromise]);

    if (payment.timeout) {
      trace.push({
        correlationId,
        step: "PAYMENT_TIMEOUT",
      });

      return {
        code: "PENDING_REVIEW",
        retryable: true,
        trace,
      };
    }

    if (payment.status !== "PAID" && payment.status !== "DISPENSATION") {
      trace.push({
        correlationId,
        step: "PAYMENT_REJECTED",
        status: payment.status,
      });

      return {
        code: "PAYMENT_REJECTED",
        trace,
      };
    }

    trace.push({
      correlationId,
      step: "PAYMENT_OK",
      status: payment.status,
    });

    const currentSeats = this.availableSeats(request.classId);

    if (currentSeats <= 0) {
      trace.push({
        correlationId,
        step: "CLASS_FULL",
      });

      return {
        code: "CLASS_FULL",
        trace,
      };
    }

    this.seats.set(request.classId, currentSeats - 1);

    trace.push({
      correlationId,
      step: "SEAT_RESERVED",
      remainingSeats: this.availableSeats(request.classId),
    });

    try {
      const enrollment = await this.db.save({
        studentId: request.studentId,
        classId: request.classId,
        term: request.term,
      });

      trace.push({
        correlationId,
        step: "ENROLLMENT_SAVED",
        enrollmentId: enrollment.id,
      });

      const event = {
        eventId: `EnrollmentConfirmed-${enrollment.id}`,
        correlationId,
        type: "EnrollmentConfirmed",
        enrollmentId: enrollment.id,
        studentId: request.studentId,
      };

      await this.notification.publish(event);

      trace.push({
        correlationId,
        step: "NOTIFICATION_SENT",
      });

      return {
        code: "CONFIRMED",
        enrollmentId: enrollment.id,
        trace,
      };
    } catch {
      this.seats.set(request.classId, this.availableSeats(request.classId) + 1);

      trace.push({
        correlationId,
        step: "ROLLBACK",
      });

      return {
        code: "SAVE_FAILED",
        trace,
      };
    }
  }
}
