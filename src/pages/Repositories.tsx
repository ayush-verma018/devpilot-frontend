import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  GitBranch,
  ExternalLink,
  LockKeyhole,
  Globe,
  Search,
  RefreshCw,
  AlertCircle,
  FolderGit2,
} from "lucide-react";
import {
  getGithubRepositories,
  type GitHubRepository,
} from "../services/github.service";

export default function Repositories() {
  const navigate = useNavigate();

  const [repositories, setRepositories] = useState<GitHubRepository[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [visibility, setVisibility] = useState<"all" | "public" | "private">(
    "all",
  );

  const fetchRepositories = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getGithubRepositories();
      setRepositories(data);
    } catch {
      setError("Unable to load repositories. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();

    const loadRepositories = async () => {
      try {
        const data = await getGithubRepositories();

        if (!controller.signal.aborted) {
          setRepositories(data);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError("Unable to load repositories. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadRepositories();

    return () => controller.abort();
  }, []);

  const filteredRepositories = useMemo(() => {
    return repositories.filter((repository) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        repository.full_name.toLowerCase().includes(searchTerm) ||
        (repository.description ?? "").toLowerCase().includes(searchTerm);

      const matchesVisibility =
        visibility === "all" ||
        (visibility === "private" && repository.private) ||
        (visibility === "public" && !repository.private);

      return matchesSearch && matchesVisibility;
    });
  }, [repositories, search, visibility]);

  const openRepository = (repository: GitHubRepository) => {
    const [owner, repo] = repository.full_name.split("/");

    if (!owner || !repo) return;

    navigate(
      `/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Repositories</h1>
          <p className="mt-1 text-sm text-gray-500">
            Browse and manage your connected GitHub repositories.
          </p>
        </div>

        <button
          onClick={fetchRepositories}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total repositories</p>
            <GitBranch size={19} className="text-indigo-500" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-gray-900">
            {repositories.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Private repositories</p>
            <LockKeyhole size={19} className="text-indigo-500" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-gray-900">
            {repositories.filter((repository) => repository.private).length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Public repositories</p>
            <Globe size={19} className="text-indigo-500" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-gray-900">
            {repositories.filter((repository) => !repository.private).length}
          </p>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search repositories..."
              className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pr-4 pl-10 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={visibility}
            onChange={(event) =>
              setVisibility(event.target.value as typeof visibility)
            }
            className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="all">All repositories</option>
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>
        </div>

        {loading ? (
          <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
            <RefreshCw
              size={26}
              className="mx-auto animate-spin text-indigo-500"
            />
            <p className="mt-3 text-sm text-gray-500">
              Loading your repositories...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
            <AlertCircle size={26} className="mx-auto text-red-500" />
            <p className="mt-3 text-sm text-red-700">{error}</p>
            <button
              onClick={fetchRepositories}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
            >
              Try again
            </button>
          </div>
        ) : repositories.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
            <FolderGit2 size={32} className="mx-auto text-gray-400" />
            <h2 className="mt-4 text-lg font-semibold text-gray-900">
              No repositories found
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Install the DevPilot GitHub App and grant it access to your
              repositories.
            </p>
          </div>
        ) : filteredRepositories.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
            <Search size={26} className="mx-auto text-gray-400" />
            <p className="mt-3 text-sm text-gray-500">
              No repositories match your search.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredRepositories.map((repository) => (
              <div
                key={repository.id}
                role="link"
                tabIndex={0}
                onClick={() => openRepository(repository)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    openRepository(repository);
                  }
                }}
                className="cursor-pointer rounded-xl border border-gray-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50">
                      <GitBranch size={20} className="text-indigo-600" />
                    </div>

                    <div className="min-w-0">
                      <h2 className="truncate font-semibold text-gray-900">
                        {repository.name}
                      </h2>
                      <p className="mt-0.5 truncate text-xs text-gray-500">
                        {repository.full_name}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                      repository.private
                        ? "bg-amber-50 text-amber-700"
                        : "bg-green-50 text-green-700"
                    }`}
                  >
                    {repository.private ? (
                      <LockKeyhole size={12} />
                    ) : (
                      <Globe size={12} />
                    )}
                    {repository.private ? "Private" : "Public"}
                  </span>
                </div>

                <p className="mt-4 min-h-10 text-sm leading-5 text-gray-500">
                  {repository.description || "No description available."}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    {repository.language && (
                      <span className="rounded-md bg-gray-100 px-2 py-1 font-medium text-gray-700">
                        {repository.language}
                      </span>
                    )}
                    <span>Default: {repository.default_branch}</span>
                  </div>

                  <a
                    href={repository.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    GitHub
                    <ExternalLink size={14} />
                  </a>
                </div>

                <p className="mt-3 text-xs font-medium text-indigo-600">
                  View repository details →
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
