"use server";

import { createPublicClient } from "@/lib/supabase/public";

export type ContactState = { ok: boolean; error?: string };

export async function sendMessage(
  _prev: ContactState,
  formData: FormData
): Promise<ContactState> {
  // Hidden "website" field: real visitors never see it, bots often fill it.
  if (String(formData.get("website") ?? "") !== "") {
    return { ok: true };
  }

  // Bots submit instantly. People take a few seconds.
  const startedAt = Number(formData.get("t"));
  if (!Number.isFinite(startedAt) || startedAt <= 0 || Date.now() - startedAt < 2500) {
    return { ok: false, error: "Please wait a moment and press Send again." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (name.length < 1 || name.length > 100) {
    return { ok: false, error: "Please enter your name (up to 100 characters)." };
  }
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 200) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (message.length < 1 || message.length > 2000) {
    return { ok: false, error: "Please write a message (up to 2000 characters)." };
  }

  const supabase = createPublicClient();
  const { error } = await supabase.from("messages").insert({ name, email, message });

  if (error) {
    return {
      ok: false,
      error: "Sorry, your message could not be sent. Please try again later or use the email link above.",
    };
  }
  return { ok: true };
}
