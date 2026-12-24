// Static assets are served directly. Only videos pass through here, because
// iPhones need byte-range responses to play them.
export default {
  async fetch(request, env) {
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") || "");
    const headers = new Headers(request.headers);
    headers.delete("Range");
    const res = await env.ASSETS.fetch(new Request(request, { headers }));
    if (res.status !== 200) return res;
    const out = new Headers(res.headers);
    out.set("Accept-Ranges", "bytes");
    if (!range || (!range[1] && !range[2]) || request.method !== "GET") {
      return new Response(res.body, { status: 200, headers: out });
    }
    const body = await res.arrayBuffer();
    const size = body.byteLength;
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start > end || start >= size) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    }
    out.set("Content-Range", `bytes ${start}-${end}/${size}`);
    out.set("Content-Length", String(end - start + 1));
    return new Response(body.slice(start, end + 1), { status: 206, headers: out });
  },
};
