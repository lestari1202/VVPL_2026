export class NotificationService {
  constructor() {
    this.sent = [];
    this.processedEventIds = new Set();
  }

  async publish(event) {
    if (this.processedEventIds.has(event.eventId)) {
      return {
        sent: false,
        duplicate: true,
      };
    }

    this.processedEventIds.add(event.eventId);
    this.sent.push(event);

    return {
      sent: true,
      duplicate: false,
    };
  }

  count() {
    return this.sent.length;
  }
}
