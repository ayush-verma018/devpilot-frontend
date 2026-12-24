import { useEffect, useState } from "react";
import { Copy, Check, FileCode, AlertCircle, Loader2 } from "lucide-react";
import { Highlight, themes } from "prism-react-renderer";
import {
  getGithubRepositoryFile,
  type GitHubRepositoryContent,
} from "../../services/github.service";

interface RepositoryCodeViewerProps {
  owner: string;
  repo: string;
  file: GitHubRepositoryContent | null;
}

interface ViewerState {
  path: string | null;
  content: string | null;
  loading: boolean;
  error: string;
}

function getLanguage(fileName: string) {
  const extension = fileName.split(".").pop()?.toLowerCase();

  const languages: Record<string, string> = {
    js: "javascript",
    jsx: "jsx",
    ts: "typescript",
    tsx: "tsx",
    py: "python",
    java: "java",
    cpp: "cpp",
    c: "c",
    cs: "csharp",
    go: "go",
    rs: "rust",
    php: "php",
    rb: "ruby",
    html: "markup",
    xml: "markup",
    css: "css",
    scss: "scss",
    json: "json",
    yml: "yaml",
    yaml: "yaml",
    md: "markdown",
    sql: "sql",
    sh: "bash",
    bash: "bash",
  };

  return languages[extension ?? ""] ?? "text";
}

function isBinaryFile(fileName: string) {
  const extension = fileName.split(".").pop()?.toLowerCase();

  const binaryExtensions = [
    "png",
    "jpg",
    "jpeg",
    "gif",
    "webp",
    "ico",
    "pdf",
    "zip",
    "gz",
    "exe",
    "dll",
    "so",
    "mp3",
    "mp4",
    "mov",
    "woff",
    "woff2",
    "ttf",
    "otf",
    "lockb",
  ];

  return binaryExtensions.includes(extension ?? "");
}

export default function RepositoryCodeViewer({
  owner,
  repo,
  file,
}: RepositoryCodeViewerProps) {
  const [viewer, setViewer] = useState<ViewerState>({
    path: null,
    content: null,
    loading: false,
    error: "",
  });

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!file) return;

    let cancelled = false;

    const fetchFile = async () => {
      try {
        const response = await getGithubRepositoryFile(owner, repo, file.path);

        if (cancelled) return;

        setViewer({
          path: file.path,
          content: response.content,
          loading: false,
          error: response.tooLarge
            ? "This file is too large to display."
            : response.content === null
              ? "Unable to display this file."
              : "",
        });
      } catch {
        if (!cancelled) {
          setViewer({
            path: file.path,
            content: null,
            loading: false,
            error: "Failed to load file. Please try again.",
          });
        }
      }
    };

    fetchFile();

    return () => {
      cancelled = true;
    };
  }, [owner, repo, file]);

  const isCurrentFile = file !== null && viewer.path === file.path;
  const loading = file !== null && !isCurrentFile;
  const content = isCurrentFile ? viewer.content : null;
  const error = isCurrentFile ? viewer.error : "";

  const handleCopy = async () => {
    if (content === null) return;

    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setViewer((previous) => ({
        ...previous,
        error: "Unable to copy code to clipboard.",
      }));
    }
  };

  if (!file) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-gray-200 bg-white p-8 text-center">
        <FileCode size={36} className="mb-3 text-gray-300" />
        <p className="text-sm font-medium text-gray-700">
          Select a file to view its source code
        </p>
        <p className="mt-1 text-xs text-gray-500">
          Choose a file from the repository explorer.
        </p>
      </div>
    );
  }

  if (isBinaryFile(file.name)) {
    return (
      <div className="flex min-h-[200px] flex-col items-center justify-center rounded-xl border border-gray-200 bg-white p-8 text-center">
        <AlertCircle size={28} className="mb-3 text-amber-500" />
        <p className="text-sm font-medium text-gray-700">
          Binary file preview is not supported
        </p>
        <p className="mt-1 text-xs text-gray-500">{file.name}</p>
      </div>
    );
  }

  const language = getLanguage(file.name);

  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-gray-200 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <FileCode size={16} className="shrink-0 text-gray-500" />
          <span className="truncate text-sm font-medium text-gray-800">
            {file.name}
          </span>
          <span className="shrink-0 rounded bg-gray-100 px-2 py-1 text-xs text-gray-500">
            {language}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          disabled={content === null || loading}
          className="flex shrink-0 items-center gap-1.5 rounded-md border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center gap-2 text-sm text-gray-500">
          <Loader2 size={18} className="animate-spin" />
          Loading source code...
        </div>
      ) : error ? (
        <div className="flex min-h-[200px] items-center justify-center gap-2 px-4 text-sm text-red-600">
          <AlertCircle size={17} />
          {error}
        </div>
      ) : content !== null ? (
        <div className="max-h-[650px] overflow-auto">
          <Highlight
            theme={themes.vsLight}
            code={content}
            language={language as Parameters<typeof Highlight>[0]["language"]}
          >
            {({ tokens, getLineProps, getTokenProps }) => (
              <pre className="min-w-max py-4 text-sm leading-6">
                {tokens.map((line, lineIndex) => (
                  <div
                    key={lineIndex}
                    {...getLineProps({ line })}
                    className="table-row"
                  >
                    <span className="table-cell select-none px-4 text-right text-xs text-gray-400">
                      {lineIndex + 1}
                    </span>

                    <span className="table-cell pr-6">
                      {line.map((token, tokenIndex) => (
                        <span key={tokenIndex} {...getTokenProps({ token })} />
                      ))}
                    </span>
                  </div>
                ))}
              </pre>
            )}
          </Highlight>
        </div>
      ) : null}
    </section>
  );
}
