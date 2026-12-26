/** Investors MockHub has met and verified as investing. The admin adds more. */
export const VERIFIED_INVESTORS = ["m.alrashid@rasmal.example.com", "partners@ahsaventures.example.com", "invest@sharqiyah.example.com"]

export function isVerifiedInvestor(email: string) {
  return VERIFIED_INVESTORS.includes(email.trim().toLowerCase())
}
