import { execFile } from "node:child_process";
import { isAbsolute, relative, resolve } from "node:path";
import { promisify } from "node:util";

const git = promisify(execFile);
const postRoot = "src/content/posts/";

export type PostHistoryEntry = {
  kind: "released" | "created" | "updated" | "moved";
  date: Date;
  commit?: { hash: string; subject: string };
};

export function decodePostLog(log: string): PostHistoryEntry[] {
  const entries: PostHistoryEntry[] = [];
  for (const record of log.split("\x1e").slice(1)) {
    const [hash, rawDate, subject, status = ""] = record.split("\0");
    const date = new Date(rawDate ?? "");
    if (
      !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(hash ?? "") ||
      !Number.isFinite(+date)
    )
      continue;
    const fileStatus = status.trim();
    const kind =
      fileStatus === "A"
        ? "created"
        : fileStatus === "R100"
          ? "moved"
          : /^M$|^R\d+$/.test(fileStatus)
            ? "updated"
            : undefined;
    if (!kind) continue;
    entries.push({
      kind,
      date,
      commit: { hash, subject: subject?.trim() ?? "" },
    });
  }
  return entries;
}

export function composePostHistory(
  pubDate: Date,
  modDate: Date | null | undefined,
  commits: PostHistoryEntry[]
) {
  const entries: PostHistoryEntry[] = [
    { kind: "released", date: pubDate },
    ...commits,
  ];
  if (
    modDate &&
    +modDate > +pubDate &&
    !commits.some(entry => entry.kind === "updated" && +entry.date === +modDate)
  ) {
    entries.push({ kind: "updated", date: modDate });
  }
  // Keep the publish event, but never mistake an initial commit or a rename for an edit.
  entries.sort((a, b) => +b.date - +a.date);
  const latestEdit = entries.find(entry => entry.kind === "updated")?.date;
  return { entries, latestEdit };
}

export async function getPostHistory(
  filePath: string | undefined,
  pubDate: Date,
  modDate?: Date | null,
  cwd = process.cwd()
) {
  const path =
    filePath &&
    relative(
      cwd,
      isAbsolute(filePath) ? filePath : resolve(cwd, filePath)
    ).replace(/\\/g, "/");
  let commits: PostHistoryEntry[] = [];
  if (path?.startsWith(postRoot) && /\.mdx?$/i.test(path)) {
    try {
      const { stdout } = await git(
        "git",
        [
          "--no-pager",
          "log",
          "--follow",
          "--find-renames",
          "--diff-filter=AMR",
          "--name-status",
          "--no-notes",
          "--no-show-signature",
          "-z",
          "--format=%x1e%H%x00%cI%x00%s",
          "--",
          path,
        ],
        {
          cwd,
          encoding: "utf8",
          maxBuffer: 4 * 1024 * 1024,
          windowsHide: true,
        }
      );
      commits = decodePostLog(stdout);
    } catch {
      // Source archives or a checkout without Git still have the frontmatter dates.
    }
  }
  return composePostHistory(pubDate, modDate, commits);
}

export function githubCommitRoot(editUrl: string | undefined) {
  if (!editUrl) return undefined;
  try {
    const url = new URL(editUrl);
    const [owner, repo, action] = url.pathname.split("/").filter(Boolean);
    if (
      url.protocol === "https:" &&
      url.hostname === "github.com" &&
      owner &&
      repo &&
      action === "edit"
    )
      return `${url.origin}/${owner}/${repo}/commit/`;
  } catch {
    // Non-GitHub edit links do not imply a GitHub commit URL.
  }
  return undefined;
}
