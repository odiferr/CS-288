self.onmessage = ({ data: [pattern, flags, s] }) => {
  try {
    const re = new RegExp(pattern, flags + 'gdm'),
      out = [];
    for (const x of s.matchAll(re)) {
      out.push(x.indices);
      if (out.length >= 300) break;
    }
    postMessage(out);
  } catch (e) {
    postMessage(e.message);
  }
};
