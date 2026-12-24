import { useEffect, useState } from "react";
import { AlertCircle, FolderGit2, RefreshCw } from "lucide-react";

import RepositoryBreadcrumbs from "./RepositoryBreadcrumbs";
import RepositoryFileList from "./RepositoryFileList";
import RepositoryCodeViewer from "./RepositoryCodeViewer";

import {
  getGithubRepositoryContents,
  type GitHubRepositoryContent,
} from "../../services/github.service";

interface RepositoryFileExplorerProps {
  owner: string;
  repo: string;
  defaultBranch: string;
}

export default function RepositoryFileExplorer({
  owner,
  repo,
  defaultBranch,
}: RepositoryFileExplorerProps) {
  const [contents, setContents] = useState<GitHubRepositoryContent[]>([]);
  const [currentPath, setCurrentPath] = useState("");
  const [selectedFile, setSelectedFile] =
    useState<GitHubRepositoryContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const fetchContents = async () => {
      try {
        const result = await getGithubRepositoryContents(
          owner,
          repo,
          currentPath,
          defaultBranch,
        );

        if (!cancelled) {
          setContents(result);
          setError("");
        }
      } catch {
        if (!cancelled) {
          setContents([]);
          setError("Unable to load repository contents.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchContents();

    return () => {
      cancelled = true;
    };
  }, [owner, repo, currentPath, defaultBranch, refreshKey]);

  const navigateToDirectory = (path: string) => {
    setCurrentPath(path);
    setSelectedFile(null);
    setError("");
    setLoading(true);
  };

  const refreshContents = () => {
    setLoading(true);
    setRefreshKey((previous) => previous + 1);
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <FolderGit2 size={18} className="text-gray-500" />
            <h2 className="text-base font-semibold text-gray-900">
              Repository explorer
            </h2>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Browse files and inspect source code.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshContents}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="mb-4 border-b border-gray-100 pb-3">
        <RepositoryBreadcrumbs
          currentPath={currentPath}
          onNavigate={navigateToDirectory}
        />
      </div>

      {error ? (
        <div className="flex min-h-[180px] flex-col items-center justify-center gap-3 text-center">
          <AlertCircle size={28} className="text-red-500" />
          <p className="text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={refreshContents}
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            Try again
          </button>
        </div>
      ) : loading ? (
        <div className="flex min-h-[180px] items-center justify-center">
          <RefreshCw size={20} className="animate-spin text-gray-400" />
          <span className="ml-2 text-sm text-gray-500">
            Loading directory...
          </span>
        </div>
      ) : (
        <RepositoryFileList
          contents={contents}
          onNavigate={navigateToDirectory}
          onSelectFile={setSelectedFile}
          selectedFile={selectedFile}
        />
      )}

      <div className="mt-5">
        <RepositoryCodeViewer owner={owner} repo={repo} file={selectedFile} />
      </div>
    </section>
  );
}
