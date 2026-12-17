import { logStructured } from "./logger";

export type NotificationEventType =
  | "ORDER_PLACED"
  | "ORDER_SHIPPED"
  | "ORDER_DELIVERED"
  | "ORDER_CANCELLED"
  | "REFUND_INITIATED";

export interface NotificationPayload {
  id: string;
  eventType: NotificationEventType;
  channel: "EMAIL" | "SMS";
  recipient: string;
  subject?: string;
  message: string;
  orderId: string;
  correlationId: string;
  provider: string;
  status: "SENT" | "QUEUED_STUB";
  createdAt: string;
}

export interface OrderNotificationInput {
  eventType: NotificationEventType;
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  totalAmount?: number;
  trackingNumber?: string;
  courierPartner?: string;
  correlationId: string;
}

declare global {
  var __notificationOutbox: NotificationPayload[] | undefined;
}

function getOutboxFilePath(): string | null {
  if (typeof window !== "undefined") return null;
  try {
    const path = require("path");
    const fs = require("fs");
    const dir = path.join(process.cwd(), ".data");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    return path.join(dir, "notifications_outbox.json");
  } catch {
    return null;
  }
}

function persistNotification(entry: NotificationPayload) {
  if (!global.__notificationOutbox) {
    global.__notificationOutbox = [];
  }
  global.__notificationOutbox.unshift(entry);
  if (global.__notificationOutbox.length > 200) {
    global.__notificationOutbox = global.__notificationOutbox.slice(0, 200);
  }
  const fp = getOutboxFilePath();
  if (!fp) return;
  try {
    const fs = require("fs");
    fs.writeFileSync(fp, JSON.stringify(global.__notificationOutbox, null, 2), "utf8");
  } catch {
    // Non-fatal
  }
}

export function getDispatchedNotifications(orderId?: string): NotificationPayload[] {
  if (!global.__notificationOutbox) {
    const fp = getOutboxFilePath();
    if (fp) {
      try {
        const fs = require("fs");
        if (fs.existsSync(fp)) {
          global.__notificationOutbox = JSON.parse(fs.readFileSync(fp, "utf8"));
        }
      } catch {
        global.__notificationOutbox = [];
      }
    } else {
      global.__notificationOutbox = [];
    }
  }
  const list = global.__notificationOutbox || [];
  return orderId ? list.filter((n) => n.orderId === orderId) : list;
}

function buildCopy(input: OrderNotificationInput): { subject: string; emailBody: string; smsBody: string } {
  const amtStr = input.totalAmount !== undefined ? `₹${Math.round(input.totalAmount).toLocaleString("en-IN")}` : "";
  switch (input.eventType) {
    case "ORDER_PLACED":
      return {
        subject: `Order Confirmed: ${input.orderId} (${amtStr})`,
        emailBody: `Hi ${input.customerName}, your BharatKart order ${input.orderId} for ${amtStr} has been confirmed.`,
        smsBody: `BharatKart: Order ${input.orderId} (${amtStr}) confirmed! Track live in My Orders.`,
      };
    case "ORDER_SHIPPED":
      return {
        subject: `Order Shipped: ${input.orderId}`,
        emailBody: `Hi ${input.customerName}, your order ${input.orderId} has been dispatched via ${
          input.courierPartner || "BlueDart Express"
        }${input.trackingNumber ? ` (AWB: ${input.trackingNumber})` : ""}.`,
        smsBody: `BharatKart: Order ${input.orderId} shipped via ${
          input.courierPartner || "Express"
        }${input.trackingNumber ? ` AWB ${input.trackingNumber}` : ""}.`,
      };
    case "ORDER_DELIVERED":
      return {
        subject: `Order Delivered: ${input.orderId}`,
        emailBody: `Hi ${input.customerName}, your BharatKart order ${input.orderId} has been delivered. Download your GST invoice anytime.`,
        smsBody: `BharatKart: Order ${input.orderId} delivered! Thank you for shopping with us.`,
      };
    case "ORDER_CANCELLED":
      return {
        subject: `Order Cancelled: ${input.orderId}`,
        emailBody: `Hi ${input.customerName}, your BharatKart order ${input.orderId} has been cancelled as requested. Any prepaid amount is refunded to source within 3-5 business days.`,
        smsBody: `BharatKart: Order ${input.orderId} cancelled. Refund (if prepaid) initiated to source.`,
      };
    case "REFUND_INITIATED":
      return {
        subject: `Refund Initiated for Order ${input.orderId}`,
        emailBody: `Hi ${input.customerName}, refund ${amtStr} for order ${input.orderId} has been initiated to your original payment method.`,
        smsBody: `BharatKart: Refund ${amtStr} for ${input.orderId} initiated to original source.`,
      };
  }
}

export async function dispatchOrderNotification(input: OrderNotificationInput): Promise<NotificationPayload[]> {
  const { subject, emailBody, smsBody } = buildCopy(input);
  const now = new Date().toISOString();
  const webhookUrl = process.env.NOTIFICATION_WEBHOOK_URL;
  const dispatched: NotificationPayload[] = [];

  const emailEntry: NotificationPayload = {
    id: `ntf_em_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    eventType: input.eventType,
    channel: "EMAIL",
    recipient: input.customerEmail,
    subject,
    message: emailBody,
    orderId: input.orderId,
    correlationId: input.correlationId,
    provider: webhookUrl ? "webhook-smtp" : "stub-email-outbox",
    status: webhookUrl ? "SENT" : "QUEUED_STUB",
    createdAt: now,
  };

  const smsEntry: NotificationPayload = {
    id: `ntf_sms_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    eventType: input.eventType,
    channel: "SMS",
    recipient: input.customerPhone,
    message: smsBody,
    orderId: input.orderId,
    correlationId: input.correlationId,
    provider: webhookUrl ? "webhook-sms" : "stub-sms-outbox",
    status: webhookUrl ? "SENT" : "QUEUED_STUB",
    createdAt: now,
  };

  if (webhookUrl) {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-correlation-id": input.correlationId },
      body: JSON.stringify({ notifications: [emailEntry, smsEntry] }),
    }).catch(() => {});
  }

  persistNotification(emailEntry);
  persistNotification(smsEntry);
  dispatched.push(emailEntry, smsEntry);

  logStructured("info", "notification.dispatched", {
    correlationId: input.correlationId,
    orderId: input.orderId,
    meta: { eventType: input.eventType, channels: ["EMAIL", "SMS"], count: 2 },
  });

  return dispatched;
}
