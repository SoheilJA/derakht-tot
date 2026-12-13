import type { H3Event } from "h3";

const encoder = new TextEncoder();
const toB64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const fromB64 = (value: string) =>
  Uint8Array.from(atob(value), (c) => c.charCodeAt(0));

async function derive(
  event: H3Event,
  password: string,
  salt: Uint8Array<ArrayBuffer>,
) {
  const { passwordPepper } = useRuntimeConfig(event);
  if (!passwordPepper)
    throw createError({
      statusCode: 500,
      message: "NUXT_PASSWORD_PEPPER تنظیم نشده",
    });

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password + passwordPepper),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: 100_000 },
    key,
    256,
  );
  return toB64(new Uint8Array(bits));
}

export async function createPasswordHash(event: H3Event, password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `${toB64(salt)}:${await derive(event, password, salt)}`;
}

export async function checkPassword(
  event: H3Event,
  stored: string,
  password: string,
) {
  const [salt = "", expected = ""] = stored.split(":");
  const actual = await derive(event, password, fromB64(salt));
  let diff = actual.length ^ expected.length;
  for (let i = 0; i < actual.length; i++)
    diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
