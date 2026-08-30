import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "crypto";

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");

  const hash = scryptSync(
    password,
    salt,
    64
  ).toString("hex");

  return `${salt}:${hash}`;
}

export function verifyPassword(
  password: string,
  storedHash: string
) {
  const parts = storedHash.split(":");

  if (parts.length !== 2) {
    return false;
  }

  const [salt, storedKey] = parts;

  if (!salt || !storedKey) {
    return false;
  }

  const derivedKey = scryptSync(
    password,
    salt,
    64
  );

  const storedBuffer = Buffer.from(
    storedKey,
    "hex"
  );

  if (
    derivedKey.length !==
    storedBuffer.length
  ) {
    return false;
  }

  return timingSafeEqual(
    derivedKey,
    storedBuffer
  );
}

export function createSessionToken() {
  return randomBytes(32).toString("hex");
}

export function getSessionExpiry() {
  const expiry = new Date();

  expiry.setDate(
    expiry.getDate() + 7
  );

  return expiry.toISOString();
}