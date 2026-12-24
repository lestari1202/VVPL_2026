export class EnrollmentDB {
  constructor() {
    this.enrollments = [];
    this.failSave = false;
  }

  async save(record) {
    if (this.failSave) {
      throw new Error("SAVE_FAILED");
    }

    const duplicate = this.enrollments.find(
      (item) =>
        item.studentId === record.studentId &&
        item.classId === record.classId &&
        item.term === record.term,
    );

    if (duplicate) {
      return duplicate;
    }

    const saved = {
      id: `ENR-${this.enrollments.length + 1}`,
      ...record,
    };

    this.enrollments.push(saved);

    return saved;
  }

  count() {
    return this.enrollments.length;
  }
}
