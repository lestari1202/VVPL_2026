export class PaymentAdapter {
  constructor({ status = "PAID", delayMs = 0 } = {}) {
    this.status = status;
    this.delayMs = delayMs;
  }

  async getStatus(studentId) {
    await new Promise((resolve) => {
      setTimeout(resolve, this.delayMs);
    });

    return {
      studentId,
      status: this.status,
    };
  }
}
