export function dateLabel(value: string) {
  return value.slice(0, 10).split("-").reverse().join("/");
}

export function amountLabel(value: string) {
  const [integer, decimals] = value.split(".");
  const label = new Intl.NumberFormat("es-CO").format(BigInt(integer));
  return decimals ? label + "," + decimals : label;
}

export function safeSource(value: string) {
  try {
    const url = new URL(value);
    return url.origin === "https://community.secop.gov.co" && !url.username && !url.password
      && url.pathname === "/Public/Tendering/OpportunityDetail/Index" ? url.href : null;
  } catch {
    return null;
  }
}

export function isPublicCode(value: string) {
  return /^[A-Za-z0-9_.~-]{1,100}$/.test(value) && value !== "." && value !== "..";
}
