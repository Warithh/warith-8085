// A program travels inside the link itself, after the # sign, so nothing is sent to a server.
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Share = api;
})(globalThis, function () {
  "use strict";
  const SITE = "https://warithh.github.io/warith-8085/";
  const LIMIT = 65536;

  const toBase64 = (bytes) => btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const fromBase64 = (text) => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

  async function pipe(bytes, stream) {
    const writer = stream.writable.getWriter();
    // A damaged link makes these reject as well as the reader; the reader reports it.
    writer.write(bytes).catch(() => {});
    writer.close().catch(() => {});
    const reader = stream.readable.getReader(), chunks = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > LIMIT) { reader.cancel().catch(() => {}); throw new Error("too long"); }
      chunks.push(value);
    }
    const out = new Uint8Array(size);
    let at = 0;
    for (const chunk of chunks) { out.set(chunk, at); at += chunk.length; }
    return out;
  }
  async function encode(program) {
    const bytes = new TextEncoder().encode(JSON.stringify({
      s: program.source, ...(program.mode === "machine" ? { m: 1, o: program.origin } : {}),
    }));
    if (bytes.length > LIMIT) throw new Error("too long");
    if (typeof CompressionStream === "undefined") return `t${toBase64(bytes)}`;
    return `z${toBase64(await pipe(bytes, new CompressionStream("deflate-raw")))}`;
  }
  // Returns { source, mode, origin }, or null when the text is not a program link.
  async function decode(text) {
    try {
      let bytes = fromBase64(text.slice(1));
      if (text[0] === "z") bytes = await pipe(bytes, new DecompressionStream("deflate-raw"));
      else if (text[0] !== "t") return null;
      const data = JSON.parse(new TextDecoder().decode(bytes));
      if (typeof data.s !== "string") return null;
      const machine = data.m === 1;
      return { source: data.s, mode: machine ? "machine" : "assembly", origin: machine && /^[0-9A-F]{1,4}$/i.test(data.o) ? data.o : "0000" };
    } catch {
      return null;
    }
  }
  const fromHash = (hash) => (/^#code=(.+)$/.exec(hash || "") || [])[1] || null;
  async function link(program, page) {
    // The desktop program has no address of its own, so its links open the website.
    const base = page && /^https?:/.test(page) ? new URL("index.html", page).href : `${SITE}index.html`;
    return `${base}#code=${await encode(program)}`;
  }
  return { encode, decode, fromHash, link };
});
