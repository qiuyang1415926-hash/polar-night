export const PDF_LIMIT = 20 * 1024 * 1024;
export const resourceFilePath = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.pdf$/i;

// Check the actual file header, rather than trusting a filename or MIME type.
export function isPdf(bytes: Uint8Array): boolean {
  return /^%PDF-(?:1\.[0-7]|2\.0)(?:\r|\n| )/.test(
    String.fromCharCode(...bytes.slice(0, 16)),
  );
}
