// Texto lido de cada questão e nome do mp3 (usado no navegador e por p3/voz.py).
(function (g) {
  const L = "abcde", clean = s => String(s).replace(/\*\*/g, "").replace(/→/g, ", depois, ");
  function speech(q) {
    if (q.t === "vf") return "Verdadeiro ou falso? " + q.items.map(i => clean(i[0])).join(" ");
    let t = clean(q.q || "");
    if (q.t === "mc") t += " " + q.o.map((o, j) => `Alternativa ${L[j].toUpperCase()}: ${clean(o).replace(/\.$/, "")}.`).join(" ");
    if (q.t === "match") t += " Opções: " + q.cols.map((c, j) => `${j + 1}, ${c}.`).join(" ") + " Descrições: " + q.rows.map(r => clean(r[0])).join(" ");
    if (q.t === "fill") t += " " + clean(q.text).replace(/__/g, "lacuna") + " Opções: " + q.bank.map((b, j) => `${j + 1}, ${b}.`).join(" ");
    return t.trim();
  }
  const name = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return "audio/" + h.toString(36) + ".mp3"; };
  g.VOZ = { speech, name };
})(typeof window === "undefined" ? globalThis : window);
