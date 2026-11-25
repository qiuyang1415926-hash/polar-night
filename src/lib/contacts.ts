/** Contact lines from the About profile, shared by the server page and the client cards. */
export type Contact = { label: string; value: string; kind: "email" | "link" | "text"; href?: string; display: string; badge: string; hue: number };

const platforms: [RegExp, string, number][] = [
  [/mail|邮箱/i, "@", 0], [/github/i, "GH", 5], [/^x$|twitter|x\.com/i, "𝕏", 5], [/instagram/i, "IG", 1], [/linkedin/i, "in", 2],
  [/bilibili|b站/i, "B", 3], [/weibo|微博/i, "WB", 1], [/xiaohongshu|rednote|小红书|xhslink/i, "RED", 1], [/zhihu|知乎/i, "Zh", 2],
  [/wechat|weixin|微信/i, "WC", 4], [/telegram|t\.me/i, "TG", 3], [/discord/i, "DC", 2], [/youtube|youtu\.be/i, "YT", 1],
  [/qq/i, "QQ", 3], [/douban|豆瓣/i, "DB", 4], [/blog|site|web|homepage|主页/i, "www", 0],
];

/** "GitHub | https://github.com/you" → a contact card; a bare email or https link also works. */
export function parseContacts(text: string, website = ""): Contact[] {
  const lines = text.split(/\n/).map(line => line.trim()).filter(Boolean);
  if (website && !lines.some(line => line.includes(website))) lines.push(`Website | ${website}`);
  return lines.map(line => {
    const split = /^(.+?)\s*[|｜]\s*(.+)$/.exec(line);
    const value = (split ? split[2] : line).trim();
    const email = /^(mailto:)?[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(value), link = /^https:\/\/\S+$/i.test(value);
    let host = "";
    if (link) { try { host = new URL(value).hostname.replace(/^www\./, ""); } catch { host = ""; } }
    const label = split ? split[1].trim() : email ? "Email" : host || "Contact";
    const match = platforms.find(([pattern]) => pattern.test(label) || (host && pattern.test(host)));
    const address = value.replace(/^mailto:/i, "");
    return {
      label, value: address,
      kind: email ? "email" : link && host ? "link" : "text",
      href: email ? `mailto:${address}` : link && host ? value : undefined,
      display: link && host ? `${host}${new URL(value).pathname.replace(/\/$/, "")}` : address,
      badge: match?.[1] ?? label.slice(0, 2), hue: match?.[2] ?? label.length % 6,
    };
  });
}
