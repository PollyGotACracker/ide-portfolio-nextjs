/**
 * 화면에 표시되는 텍스트를 행 단위로 추출한다.
 * 인덱스와 본문 강조에 같은 행 구분과 공백 규칙을 적용한다.
 * - pattern이 없으면 인덱스에 저장할 행을 rows로 반환한다.
 * - pattern이 있으면 본문에서 강조할 범위를 ranges로 반환한다.
 */

export function searchContent(root: Element, pattern?: RegExp) {
  // Puppeteer가 이 함수만 브라우저에 전달하므로 DOM 탐색에 필요한 값은 함수 안에서 정의한다.
  const rows: { line: string; section: string; heading: boolean }[] = [];
  const ranges: Range[] = [];
  // 현재 블록의 텍스트 노드와 text에서 각 노드가 시작하는 위치
  const parts: { node: Text; start: number }[] = [];
  let text = "";

  /** 현재 블록의 텍스트를 행으로 나누어 rows에 추가하거나, pattern과 일치하는 범위를 ranges에 추가한다. */
  function flush() {
    if (!parts.length) return;
    const parent = parts[0].node.parentElement;
    const section =
      parent?.closest("section[data-id]")?.getAttribute("data-id") ?? "";
    const heading = !!parent?.closest("h1,h2,h3,h4,h5,h6");
    let offset = 0;
    let i = 0;
    for (const raw of text.split("\n")) {
      const line = raw.trim();
      // 앞쪽 공백을 제거한 행의 시작 위치를 text 기준으로 계산한다.
      const base = offset + raw.length - raw.trimStart().length;
      offset += raw.length + 1;
      if (!line) continue;
      if (!pattern) {
        rows.push({ line, section, heading });
        continue;
      }
      // 인라인 요소에 나뉜 문구의 시작과 끝을 각각 원래 텍스트 노드에 매핑한다.
      for (const { index, 0: value } of line.matchAll(pattern)) {
        if (!value) continue;
        const start = base + index;
        const end = start + value.length;
        while (parts[i + 1]?.start <= start) i++;
        const range = new Range();
        range.setStart(
          parts[i].node,
          Math.min(parts[i].node.length, start - parts[i].start),
        );
        while (parts[i + 1]?.start < end) i++;
        range.setEnd(
          parts[i].node,
          Math.min(parts[i].node.length, end - parts[i].start),
        );
        if (!range.collapsed) ranges.push(range);
      }
    }
    text = "";
    parts.length = 0;
  }

  /** 하위 노드를 순회하며 텍스트를 수집하고 블록 요소의 앞뒤에서 행을 구분한다. */
  function visit(node: Node) {
    if (node instanceof Text && node.data) {
      parts.push({ node, start: text.length });
      text += node.data;
    } else if (node instanceof Element) {
      // 다른 페이지로 수집되는 내용은 인덱스에서만 제외하고 본문에서는 강조한다.
      if (!pattern && node.hasAttribute("data-search-exclude")) return;
      if (
        node.matches(
          'style,script,button,svg,img,[aria-hidden="true"],.linenumber,.react-syntax-highlighter-line-number',
        )
      )
        return;
      const block = node.matches(
        "div,p,section,article,h1,h2,h3,h4,h5,h6,li,pre,br,td,th,blockquote",
      );
      if (block) flush();
      // 화면에서 간격으로 구분된 span의 텍스트가 한 단어로 합쳐지지 않도록 공백을 추가한다.
      if (node.matches("span + span") && !node.closest("pre,code")) text += " ";
      node.childNodes.forEach(visit);
      if (block) flush();
    }
  }
  visit(root);
  flush();
  return { rows, ranges };
}
