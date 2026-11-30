import type { ComponentType } from "react";
import { template as contactNotificationTemplate } from "./contact-notification";

export interface TemplateEntry {
  component: ComponentType<any>;
  subject: string | ((data: Record<string, any>) => string);
  displayName?: string;
  previewData?: Record<string, any>;
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string;
}

/** Templates available to server-side notifications and the secured preview. */
export const TEMPLATES: Record<string, TemplateEntry> = {
  "contact-notification": contactNotificationTemplate,
};
