import { createFileRoute } from "@tanstack/react-router";
import { contactSubmissionSchema } from "@/lib/contact-validation";

const MAX_BODY_BYTES = 64_000;
const GENERIC_ERROR = "L’envoi a rencontré un problème. Merci de réessayer dans un moment.";
const STORED_ERROR = "Votre message est enregistré, mais la notification est momentanément indisponible. Merci de réessayer plus tard.";

function formValue(data: FormData, key: string): string | undefined {
  const value = data.get(key);
  return typeof value === "string" ? value : undefined;
}

function errorCode(error: unknown): string {
  if (error && typeof error === "object" && "code" in error) return String(error.code);
  return "notification_failed";
}

export async function handleContactPost(request: Request): Promise<Response> {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return Response.json({ error: GENERIC_ERROR }, { status: 403 });
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_BODY_BYTES) {
    return Response.json({ error: GENERIC_ERROR }, { status: 413 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: GENERIC_ERROR }, { status: 400 });
  }

  const trap = formData.get("form_fields[website]");
  if ((typeof trap === "string" && trap.trim()) || (trap && typeof trap !== "string")) {
    return Response.json({ ok: true });
  }

  const parsed = contactSubmissionSchema.safeParse({
    name: formValue(formData, "form_fields[name]"),
    email: formValue(formData, "form_fields[email]"),
    phone: formValue(formData, "form_fields[phone]"),
    message: formValue(formData, "form_fields[message]"),
    website: formValue(formData, "form_fields[website]"),
  });
  if (!parsed.success) {
    return Response.json({ error: "Merci de vérifier votre nom, votre e-mail et votre message." }, { status: 400 });
  }

  const { website: _website, ...submission } = parsed.data;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: stored, error: insertError } = await supabaseAdmin
    .from("contact_submissions")
    .insert({
      name: submission.name,
      email: submission.email,
      phone: submission.phone || null,
      message: submission.message,
      notification_status: "pending",
    })
    .select("id")
    .single();

  if (insertError || !stored) {
    console.error("Contact submission storage failed", insertError?.message || "missing row");
    return Response.json({ error: GENERIC_ERROR }, { status: 500 });
  }

  try {
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    const result = await sendTemplateEmail("contact-notification", "", {
      templateData: {
        name: submission.name,
        email: submission.email,
        phone: submission.phone || "",
        message: submission.message,
      },
      replyTo: submission.email,
      idempotencyKey: `contact-notification-${stored.id}`,
    });
    const notificationStatus = result.sent ? "sent" : "suppressed";
    const { error: updateError } = await supabaseAdmin
      .from("contact_submissions")
      .update({ notification_status: notificationStatus, notification_error: null })
      .eq("id", stored.id);
    if (updateError) console.error("Contact notification status update failed", updateError.message);

    return Response.json({ ok: true });
  } catch (error) {
    const code = errorCode(error);
    const { error: updateError } = await supabaseAdmin
      .from("contact_submissions")
      .update({ notification_status: "failed", notification_error: code })
      .eq("id", stored.id);
    if (updateError) console.error("Contact failure status update failed", updateError.message);
    console.error("Contact notification failed", { submissionId: stored.id, code });
    return Response.json({ error: STORED_ERROR }, { status: 503 });
  }
}

export const Route = createFileRoute("/api/public/contact")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => handleContactPost(request),
    },
  },
});
