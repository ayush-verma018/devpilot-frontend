import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ExternalLink,
  GitBranch,
  GitFork,
  Star,
  CircleDot,
  LockKeyhole,
  Globe,
  CalendarDays,
  Clock,
  RefreshCw,
  AlertCircle,
  Code2,
} from "lucide-react";
import {
  getGithubRepositoryDetails,
  type GitHubRepositoryDetails,
} from "../services/github.service";

export default function RepositoryDetails() {
  const { owner, repo } = useParams();
  const navigate = useNavigate();

  const [repository, setRepository] = useState<GitHubRepositoryDetails | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchDetails = async () => {
      if (!owner || !repo) {
        setError("Invalid repository URL.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getGithubRepositoryDetails(owner, repo);

        if (!cancelled) {
          setRepository(data);
        }
      } catch {
        if (!cancelled) {
          setError(
            "Unable to load repository details. It may have been removed or access may have changed.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchDetails();

    return () => {
      cancelled = true;
    };
  }, [owner, repo]);

  const formatDate = (date: string | null) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <RefreshCw size={28} className="animate-spin text-indigo-500" />
        <p className="mt-3 text-sm text-gray-500">
          Loading repository details...
        </p>
      </div>
    );
  }

  if (error || !repository) {
    return (
      <div className="mx-auto max-w-7xl">
        <button
          onClick={() => navigate("/repositories")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
        >
          <ArrowLeft size={16} />
          Back to repositories
        </button>

        <div className="rounded-xl border border-red-200 bg-red-50 p-10 text-center">
          <AlertCircle size={30} className="mx-auto text-red-500" />
          <h2 className="mt-4 font-semibold text-red-800">
            Repository unavailable
          </h2>
          <p className="mt-2 text-sm text-red-700">
            {error || "Repository details could not be loaded."}
          </p>
        </div>
      </div>
    );
  }

  const metadata = [
    {
      label: "Stars",
      value: repository.stars,
      icon: Star,
    },
    {
      label: "Forks",
      value: repository.forks,
      icon: GitFork,
    },
    {
      label: "Open issues",
      value: repository.openIssues,
      icon: CircleDot,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <button
        onClick={() => navigate("/repositories")}
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-indigo-600"
      >
        <ArrowLeft size={16} />
        Back to repositories
      </button>

      <section className="rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div className="flex min-w-0 items-start gap-4">
            <img
              src={repository.owner.avatarUrl}
              alt={repository.owner.login}
              className="h-14 w-14 rounded-xl border border-gray-200"
            />

            <div className="min-w-0">
              <p className="text-sm text-gray-500">{repository.owner.login}</p>

              <h1 className="mt-1 break-words text-2xl font-semibold text-gray-900">
                {repository.name}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {repository.fullName}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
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

                {repository.language && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                    <Code2 size={12} />
                    {repository.language}
                  </span>
                )}
              </div>
            </div>
          </div>

          <a
            href={repository.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            View on GitHub
            <ExternalLink size={15} />
          </a>
        </div>

        <p className="mt-7 text-sm leading-6 text-gray-600">
          {repository.description || "No repository description available."}
        </p>

        <div className="mt-7 grid grid-cols-1 gap-4 border-t border-gray-100 pt-6 sm:grid-cols-3">
          {metadata.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-lg bg-gray-50 p-4"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white">
                  <Icon size={19} className="text-indigo-500" />
                </div>

                <div>
                  <p className="text-xl font-semibold text-gray-900">
                    {item.value.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">{item.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-gray-900">
          Repository information
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <GitBranch size={19} className="mt-0.5 text-indigo-500" />
            <div>
              <p className="text-sm font-medium text-gray-900">
                Default branch
              </p>
              <p className="mt-1 text-sm text-gray-500">
                {repository.defaultBranch}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CalendarDays size={19} className="mt-0.5 text-indigo-500" />
            <div>
              <p className="text-sm font-medium text-gray-900">Created on</p>
              <p className="mt-1 text-sm text-gray-500">
                {formatDate(repository.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock size={19} className="mt-0.5 text-indigo-500" />
            <div>
              <p className="text-sm font-medium text-gray-900">Last updated</p>
              <p className="mt-1 text-sm text-gray-500">
                {formatDate(repository.updatedAt)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <RefreshCw size={19} className="mt-0.5 text-indigo-500" />
            <div>
              <p className="text-sm font-medium text-gray-900">Last pushed</p>
              <p className="mt-1 text-sm text-gray-500">
                {formatDate(repository.pushedAt)}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
