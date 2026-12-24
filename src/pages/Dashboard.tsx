import { GitBranch, GitPullRequest, ShieldCheck, Activity } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  connectGithub,
  getGithubRepositories,
} from "../services/github.service";

export default function Dashboard() {
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState("");
  const [repositoryCount, setRepositoryCount] = useState<number | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const githubStatus = searchParams.get("github");

  const githubMessage =
    githubStatus === "connected"
      ? "GitHub account connected successfully!"
      : githubStatus === "error"
        ? "GitHub connection failed. Please try again."
        : "";

  useEffect(() => {
    let cancelled = false;

    const fetchRepositoryCount = async () => {
      try {
        const repositories = await getGithubRepositories();

        if (!cancelled) {
          setRepositoryCount(repositories.length);
        }
      } catch {
        if (!cancelled) {
          setRepositoryCount(null);
        }
      }
    };

    void fetchRepositoryCount();

    return () => {
      cancelled = true;
    };
  }, []);

  const stats = [
    {
      label: "Repositories",
      value: repositoryCount === null ? "—" : repositoryCount,
      description: "Connected GitHub repositories",
      icon: GitBranch,
    },
    {
      label: "Pull Requests",
      value: "—",
      description: "Pull request tracking coming soon",
      icon: GitPullRequest,
    },
    {
      label: "Reviews Completed",
      value: "—",
      description: "Review analytics coming soon",
      icon: ShieldCheck,
    },
    {
      label: "Issues Detected",
      value: "—",
      description: "Code analysis coming soon",
      icon: Activity,
    },
  ];

  const dismissGithubMessage = () => {
    const updatedParams = new URLSearchParams(searchParams);
    updatedParams.delete("github");
    setSearchParams(updatedParams, { replace: true });
  };

  const handleConnectGithub = async () => {
    setIsConnecting(true);
    setError("");

    try {
      await connectGithub();
    } catch {
      setError("Unable to connect GitHub. Please try again.");
      setIsConnecting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {githubMessage && (
        <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{githubMessage}</span>
          <button
            onClick={dismissGithubMessage}
            className="font-medium hover:text-green-900"
          >
            Dismiss
          </button>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Engineering Overview
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Your software quality and engineering intelligence at a glance.
        </p>
      </div>

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{stat.label}</p>
                <Icon size={19} className="text-indigo-500" />
              </div>

              <p className="mt-4 text-3xl font-semibold text-gray-900">
                {stat.value}
              </p>

              <p className="mt-2 text-xs text-gray-400">{stat.description}</p>
            </div>
          );
        })}
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-8">
        <div className="mx-auto max-w-lg py-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-50">
            <GitBranch size={26} className="text-indigo-600" />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-gray-900">
            Connect your GitHub account
          </h2>

          <button
            onClick={handleConnectGithub}
            disabled={isConnecting}
            className="mt-4 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {isConnecting ? "Connecting..." : "Connect GitHub"}
          </button>

          {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

          <p className="mt-3 text-sm leading-6 text-gray-500">
            Connect GitHub to let DevPilot analyze your codebase, review pull
            requests and identify engineering risks.
          </p>
        </div>
      </section>
    </div>
  );
}
