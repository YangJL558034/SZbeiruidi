import { NextResponse } from "next/server";
import { z } from "zod";
import { createSubmission, updateSubmissionNotification } from "@/lib/db";
import { sendContactNotification } from "@/lib/mailer";

export const runtime = "nodejs";

const contactSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.email(),
  message: z.string().min(1),
  plan: z.string().optional(),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const submissionId = createSubmission(parsed.data);
  const notification = await sendContactNotification(parsed.data);
  updateSubmissionNotification(submissionId, notification.status, notification.error ?? "");

  return NextResponse.json({ ok: true });
}
