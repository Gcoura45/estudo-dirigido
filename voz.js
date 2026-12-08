// Texto lido de cada questão e nome do mp3 (usado no navegador e por p3/voz.py).
(function (g) {
  const L = "abcde", clean = s => String(s).replace(/\*\*/g, "").replace(/→/g, ", depois, ");
  function speech(q) {
    if (q.t === "vf") return "Verdadeiro ou falso? " + q.items.map(i => clean(i[0])).join(" ");
    let t = clean(q.q || "").replace(/as lacunas/i, "o texto");  // the word "lacuna" is never spoken
    if (q.t === "mc") t += " " + q.o.map((o, j) => `Alternativa ${L[j].toUpperCase()}: ${clean(o).replace(/\.$/, "")}.`).join(" ");
    if (q.t === "match") t += " Opções: " + q.cols.map((c, j) => `${j + 1}, ${c}.`).join(" ") + " Descrições: " + q.rows.map(r => clean(r[0])).join(" ");
    if (q.t === "fill") t += " " + clean(q.text).replace(/__/g, "[pausa]")  /* p3/voz.py records it as silence */ + " Opções: " + q.bank.map((b, j) => `${j + 1}, ${b}.`).join(" ");
    return t.trim();
  }
  // lido depois do som de acerto/erro; vazio quando não há gabarito (dissertativa)
  function answer(q) {
    if (q.t === "vf") return q.items.map(i => `A afirmação é ${i[1] ? "verdadeira" : "falsa"}. ${clean(i[2])}`).join(" ");
    if (q.t === "mc") return `Resposta correta: alternativa ${L[q.a].toUpperCase()}. ${clean(q.o[q.a])}`;
    if (q.t === "match") return "Respostas corretas. " + q.rows.map(r => `${q.cols[r[1] - 1]}: ${clean(r[0]).replace(/\.$/, "")}.`).join(" ");
    if (q.t === "fill") { let n = 0; return "Resposta correta. " + clean(q.text).replace(/__/g, () => q.bank[q.a[n++] - 1]); }
    return "";
  }
  const name = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return "audio/" + h.toString(36) + ".mp3"; };
  g.VOZ = { speech, answer, name };
})(typeof window === "undefined" ? globalThis : window);
