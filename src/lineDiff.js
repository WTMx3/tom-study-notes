// A line-based LCS diff keeps unchanged SQL visible while distinguishing edits.
export function lineDiff(previous, current) {
  const a = previous ? previous.trimEnd().split("\n") : [];
  const b = current ? current.trimEnd().split("\n") : [];
  const lengths = Array.from(
    { length: a.length + 1 },
    () => new Uint32Array(b.length + 1),
  );
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      lengths[i][j] =
        a[i] === b[j]
          ? lengths[i + 1][j + 1] + 1
          : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
  const rows = [];
  let i = 0,
    j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      rows.push({ type: "same", text: a[i] });
      i++;
      j++;
    } else if (
      j < b.length &&
      (i === a.length || lengths[i][j + 1] > lengths[i + 1][j])
    ) {
      rows.push({ type: "added", text: b[j++] });
    } else rows.push({ type: "removed", text: a[i++] });
  }
  return rows;
}
