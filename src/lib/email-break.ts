export type EmailBreakParts = { local: string; domain: string };

export function emailBreakParts(address: string): EmailBreakParts {
  const at = address.lastIndexOf("@");
  return at < 0
    ? { local: address, domain: "" }
    : { local: address.slice(0, at), domain: address.slice(at) };
}
