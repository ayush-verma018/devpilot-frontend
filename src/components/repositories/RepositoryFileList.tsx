import { File, Folder, ChevronRight, FileCode, FileText } from "lucide-react";
import type { GitHubRepositoryContent } from "../../services/github.service";

interface RepositoryFileListProps {
  contents: GitHubRepositoryContent[];
  onNavigate: (path: string) => void;
  onSelectFile: (file: GitHubRepositoryContent) => void;
  selectedFile: GitHubRepositoryContent | null;
}

function getFileIcon(fileName: string) {
  const extension = fileName.split(".").pop()?.toLowerCase();

  const codeExtensions = [
    "js",
    "jsx",
    "ts",
    "tsx",
    "py",
    "java",
    "cpp",
    "c",
    "h",
    "cs",
    "go",
    "rs",
    "php",
    "rb",
    "html",
    "css",
    "scss",
    "json",
    "yml",
    "yaml",
    "sql",
    "sh",
  ];

  if (codeExtensions.includes(extension ?? "")) {
    return <FileCode size={17} className="text-blue-500" />;
  }

  if (["md", "txt", "mdx"].includes(extension ?? "")) {
    return <FileText size={17} className="text-gray-500" />;
  }

  return <File size={17} className="text-gray-400" />;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function RepositoryFileList({
  contents,
  onNavigate,
  onSelectFile,
  selectedFile,
}: RepositoryFileListProps) {
  const sortedContents = [...contents].sort((a, b) => {
    const aIsDirectory = a.type === "dir";
    const bIsDirectory = b.type === "dir";

    if (aIsDirectory !== bIsDirectory) {
      return aIsDirectory ? -1 : 1;
    }

    return a.name.localeCompare(b.name);
  });

  const handleItemClick = (item: GitHubRepositoryContent) => {
    if (item.type === "dir") {
      onNavigate(item.path);
      return;
    }

    if (item.type === "file") {
      onSelectFile(item);
    }
  };

  if (contents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Folder size={32} className="mb-3 text-gray-300" />
        <p className="text-sm font-medium text-gray-700">
          This directory is empty
        </p>
        <p className="mt-1 text-xs text-gray-500">
          No files or folders were found here.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200">
      <div className="grid grid-cols-[minmax(0,1fr)_100px] border-b border-gray-200 bg-gray-50 px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
        <span>Name</span>
        <span className="text-right">Size</span>
      </div>

      <div className="divide-y divide-gray-100">
        {sortedContents.map((item) => {
          const isDirectory = item.type === "dir";
          const isSelected = selectedFile?.path === item.path;

          return (
            <button
              key={item.path}
              type="button"
              onClick={() => handleItemClick(item)}
              disabled={!isDirectory && item.type !== "file"}
              className={`grid w-full grid-cols-[minmax(0,1fr)_100px] items-center px-4 py-3 text-left transition ${
                isSelected ? "bg-blue-50" : "hover:bg-gray-50"
              } ${
                !isDirectory && item.type !== "file"
                  ? "cursor-not-allowed opacity-50"
                  : ""
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                {isDirectory ? (
                  <Folder size={17} className="shrink-0 text-amber-500" />
                ) : (
                  getFileIcon(item.name)
                )}

                <span className="truncate text-sm font-medium text-gray-700">
                  {item.name}
                </span>

                {isDirectory && (
                  <ChevronRight size={14} className="shrink-0 text-gray-400" />
                )}
              </span>

              <span className="text-right text-xs text-gray-500">
                {isDirectory ? "—" : formatFileSize(item.size)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
