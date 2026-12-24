export class CatalogAdapter {
  constructor(response) {
    this.response = response;
  }

  async getClass(classId) {
    return {
      classId,
      ...this.response,
    };
  }
}
