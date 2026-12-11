export type PostReadingStats = { units: number; minutes: number };

export const readingPace = { hanPerMinute: 350, wordsPerMinute: 180 };
const segmenter = new Intl.Segmenter("en", { granularity: "word" });

export function estimateReadingStats(text: string): PostReadingStats {
  const han = [...text.matchAll(/\p{Script=Han}/gu)].length;
  const otherText = text.replace(/\p{Script=Han}+/gu, " ");
  let words = 0;
  for (const segment of segmenter.segment(otherText)) {
    if (segment.isWordLike) words++;
  }
  const minutes = Math.ceil(
    han / readingPace.hanPerMinute + words / readingPace.wordsPerMinute
  );
  return { units: han + words, minutes };
}

type MarkdownNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: MarkdownNode[];
};
type MarkdownFile = {
  data: { astro?: { frontmatter?: Record<string, unknown> } };
};

const excluded = new Set([
  "pre",
  "script",
  "style",
  "template",
  "svg",
  "math",
  "img",
]);
const block =
  /^(?:h[1-6]|p|div|li|td|th|section|aside|blockquote|br|summary|figcaption|hr)$/;

function collectText(node: MarkdownNode, chunks: string[]) {
  const tag = node.tagName ?? "";
  if (
    excluded.has(tag) ||
    node.properties?.hidden === true ||
    node.properties?.ariaHidden === "true" ||
    node.properties?.ariaHidden === true ||
    node.properties?.dataPagefindIgnore
  )
    return;
  if (node.type === "text") {
    if (node.value) chunks.push(node.value);
  } else {
    if (block.test(tag)) chunks.push(" ");
    for (const child of node.children ?? []) collectText(child, chunks);
    if (block.test(tag)) chunks.push(" ");
  }
}

// Reuse Astro's parsed document, so Markdown delimiters and link URLs never count.
export function rehypePostReadingStats() {
  return (tree: MarkdownNode, file: MarkdownFile) => {
    const frontmatter = file.data.astro?.frontmatter;
    if (!frontmatter) return;
    const chunks: string[] = [];
    collectText(tree, chunks);
    frontmatter.postReadingStats = estimateReadingStats(chunks.join(""));
  };
}
