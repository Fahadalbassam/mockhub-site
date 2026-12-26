import type { Txt } from "@/lib/i18n"

/*
 * Our own inline errors for the hub's short forms (the browser's bubble is English on Arabic pages).
 * Same wording and look as the sign-in form.
 */

export const NEED = {
  name: { ar: "اكتب اسمك", en: "Enter your name" },
  email: { ar: "اكتب بريدك الإلكتروني", en: "Enter your email" },
  emailBad: { ar: "اكتب بريداً إلكترونياً صحيحاً، مثل name@example.com", en: "Enter a valid email, like name@example.com" },
  message: { ar: "اكتب رسالتك", en: "Write your message" },
} satisfies Record<string, Txt>

/** Checks the named fields of a form; returns an error per field that needs one. */
export function checkForm(form: HTMLFormElement, fields: { name: string; kind?: "email"; need: Txt }[]) {
  const errors: Record<string, Txt> = {}
  for (const f of fields) {
    const v = String(new FormData(form).get(f.name) ?? "").trim()
    if (!v) errors[f.name] = f.need
    else if (f.kind === "email" && !/^\S+@\S+\.\S+$/.test(v)) errors[f.name] = NEED.emailBad
  }
  const first = fields.find((f) => errors[f.name])
  if (first) form.querySelector<HTMLElement>(`[name="${first.name}"]`)?.focus()
  return errors
}
