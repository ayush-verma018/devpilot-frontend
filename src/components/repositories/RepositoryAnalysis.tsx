import { useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Code2,
  FileCode2,
  FlaskConical,
  Loader2,
  RefreshCw,
  Wrench,
  Files,
  FileCheck,
  FileX,
  ScanSearch,
  Network,
  FolderTree,
  Workflow,
  Server,
  Monitor,
  FileCode,
} from "lucide-react";
import {
  analyzeGithubRepository,
  type RepositoryAnalysisResult,
} from "../../services/github.service";
import DependencyIntelligence from "./DependencyIntelligence";
import CodeQualityAnalysis from "./CodeQualityAnalysis";

interface RepositoryAnalysisProps {
  owner: string;
  repo: string;
}

const categoryIcons = {
  language: Code2,
  framework: FileCode2,
  database: Activity,
  tool: Wrench,
};

const categoryLabels = {
  language: "Languages",
  framework: "Frameworks",
  database: "Databases",
  tool: "Tools",
};

export default function RepositoryAnalysis({
  owner,
  repo,
}: RepositoryAnalysisProps) {
  const [analysis, setAnalysis] = useState<RepositoryAnalysisResult | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const runAnalysis = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await analyzeGithubRepository(owner, repo);
      setAnalysis(result);
    } catch {
      setError("Unable to analyze this repository. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const groupedStack = analysis?.techStack.reduce<
    Record<string, typeof analysis.techStack>
  >((groups, item) => {
    if (!groups[item.category]) {
      groups[item.category] = [];
    }

    groups[item.category].push(item);
    return groups;
  }, {});

  const confidenceStyles = {
    high: "bg-green-50 text-green-700",
    medium: "bg-amber-50 text-amber-700",
    low: "bg-gray-100 text-gray-600",
  };

  return (
    <section className="mt-8 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-semibold text-gray-900">
              Repository Analysis
            </h2>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Understand the technology, structure, architecture, and testing
            setup of this repository.
          </p>
        </div>

        <button
          onClick={runAnalysis}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : analysis ? (
            <RefreshCw className="h-4 w-4" />
          ) : (
            <Activity className="h-4 w-4" />
          )}
          {loading
            ? "Analyzing..."
            : analysis
              ? "Run Again"
              : "Analyze Repository"}
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          {error}
        </div>
      )}

      {!analysis && !loading && !error && (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
          <Activity className="mx-auto h-10 w-10 text-gray-400" />
          <h3 className="mt-4 font-medium text-gray-900">Ready to analyze</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
            Run your first repository analysis to discover its technology stack,
            architecture, project structure, and testing setup.
          </p>
        </div>
      )}

      {loading && (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" />
          <p className="mt-3 text-sm font-medium text-gray-700">
            Inspecting repository files...
          </p>
          <p className="mt-1 text-xs text-gray-500">
            This may take a little while.
          </p>
        </div>
      )}

      {analysis && !loading && (
        <>
          {/* Scan Summary */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <ScanSearch className="h-5 w-5 text-indigo-600" />
                  <h3 className="font-semibold text-gray-900">Scan Summary</h3>
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  Repository scanning statistics
                </p>
              </div>

              <span
                className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
                  analysis.scan.scanComplete
                    ? "bg-green-50 text-green-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {analysis.scan.scanComplete ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                {analysis.scan.scanComplete ? "Scan Complete" : "Limited Scan"}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                {
                  label: "Files Discovered",
                  value: analysis.scan.totalFilesDiscovered,
                  icon: Files,
                },
                {
                  label: "Files Analyzed",
                  value: analysis.scan.filesAnalyzed,
                  icon: FileCheck,
                },
                {
                  label: "Files Skipped",
                  value: analysis.scan.filesSkipped,
                  icon: FileX,
                },
                {
                  label: "Analysis Coverage",
                  value:
                    analysis.scan.totalFilesDiscovered === 0
                      ? "0%"
                      : `${Math.round(
                          (analysis.scan.filesAnalyzed /
                            analysis.scan.totalFilesDiscovered) *
                            100,
                        )}%`,
                  icon: Activity,
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.label} className="rounded-lg bg-gray-50 p-4">
                    <div className="flex items-center gap-2 text-gray-500">
                      <Icon className="h-4 w-4" />
                      <span className="text-xs">{item.label}</span>
                    </div>
                    <p className="mt-3 text-2xl font-semibold text-gray-900">
                      {item.value}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Overview */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">Technologies</p>
              <p className="mt-2 text-2xl font-semibold text-gray-900">
                {analysis.techStack.length}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">Test Files</p>
              <p className="mt-2 text-2xl font-semibold text-gray-900">
                {analysis.testing.evidence.length}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">Architecture Patterns</p>
              <p className="mt-2 text-2xl font-semibold text-gray-900">
                {analysis.architecture.patterns.length}
              </p>
            </div>
          </div>

          {/* Technology Stack */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h3 className="font-semibold text-gray-900">Technology Stack</h3>

            {analysis.techStack.length === 0 ? (
              <p className="mt-4 text-sm text-gray-500">
                No supported technologies were detected.
              </p>
            ) : (
              <div className="mt-5 space-y-5">
                {Object.entries(categoryLabels).map(([category, label]) => {
                  const items = groupedStack?.[category] ?? [];

                  if (items.length === 0) return null;

                  const Icon =
                    categoryIcons[category as keyof typeof categoryIcons];

                  return (
                    <div key={category}>
                      <div className="mb-3 flex items-center gap-2">
                        <Icon className="h-4 w-4 text-gray-500" />
                        <h4 className="text-sm font-medium text-gray-700">
                          {label}
                        </h4>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {items.map((item) => (
                          <span
                            key={item.name}
                            title={item.evidence
                              .map((evidence) => evidence.path)
                              .join("\n")}
                            className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-800"
                          >
                            {item.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Architecture Overview */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Network className="h-5 w-5 text-indigo-600" />
              <h3 className="font-semibold text-gray-900">
                Architecture Overview
              </h3>
            </div>

            {/* Architecture Patterns */}
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <Workflow className="h-5 w-5 text-gray-500" />
                <h4 className="font-semibold text-gray-900">
                  Detected Architecture Patterns
                </h4>
              </div>

              {analysis.architecture.patterns.length === 0 ? (
                <p className="mt-4 text-sm text-gray-500">
                  No common architecture patterns could be identified from the
                  available repository structure.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  {analysis.architecture.patterns.map((pattern) => (
                    <div
                      key={pattern.name}
                      className="rounded-lg border border-gray-100 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h5 className="font-medium text-gray-900">
                          {pattern.name}
                        </h5>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                            confidenceStyles[pattern.confidence]
                          }`}
                        >
                          {pattern.confidence} confidence
                        </span>
                      </div>

                      <p className="mt-2 text-sm leading-relaxed text-gray-600">
                        {pattern.description}
                      </p>

                      {pattern.evidence.length > 0 && (
                        <div className="mt-3 border-t border-gray-100 pt-3">
                          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                            Supporting Evidence
                          </p>

                          <div className="space-y-2">
                            {pattern.evidence.map((item, index) => (
                              <div
                                key={`${item.path}-${index}`}
                                className="text-sm"
                              >
                                <p className="break-all font-medium text-gray-700">
                                  {item.path}
                                </p>
                                <p className="mt-0.5 text-xs text-gray-500">
                                  {item.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Entry Points */}
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <FileCode className="h-5 w-5 text-gray-500" />
                <h4 className="font-semibold text-gray-900">
                  Application Entry Points
                </h4>
              </div>

              {analysis.architecture.entryPoints.length === 0 ? (
                <p className="mt-4 text-sm text-gray-500">
                  No common application entry points were detected.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {analysis.architecture.entryPoints.map((entry) => {
                    const Icon =
                      entry.type === "frontend"
                        ? Monitor
                        : entry.type === "backend"
                          ? Server
                          : FileCode;

                    return (
                      <div
                        key={entry.path}
                        className="flex items-start gap-3 rounded-lg bg-gray-50 p-3"
                      >
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                        <div className="min-w-0 flex-1">
                          <p className="break-all text-sm font-medium text-gray-800">
                            {entry.path}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {entry.evidence}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-md bg-white px-2 py-1 text-xs capitalize text-gray-600">
                          {entry.type}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Major Directories */}
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <FolderTree className="h-5 w-5 text-gray-500" />
                <h4 className="font-semibold text-gray-900">
                  Major Project Directories
                </h4>
              </div>

              {analysis.architecture.directories.length === 0 ? (
                <p className="mt-4 text-sm text-gray-500">
                  No major project directories were detected.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {analysis.architecture.directories.map((directory) => (
                    <div
                      key={directory.path}
                      className="rounded-lg border border-gray-100 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="break-all text-sm font-semibold text-gray-800">
                          {directory.name}/
                        </p>
                        <span className="shrink-0 text-xs text-gray-500">
                          {directory.fileCount} files
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-gray-500">
                        {directory.purpose}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <p className="text-xs text-gray-400">
              Architecture patterns are heuristic detections based on repository
              files and directory names, not a complete assessment of the
              application's internal design.
            </p>
          </div>

          {/* Dependency Intelligence */}
          <DependencyIntelligence
            graph={analysis.dependencyGraph}
            scanComplete={analysis.scan.scanComplete}
          />

          {/* Code Quality Analysis */}
          <CodeQualityAnalysis quality={analysis.codeQuality} />

          {/* Testing Overview and Project Structure */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <FlaskConical className="h-5 w-5 text-gray-500" />
                <h3 className="font-semibold text-gray-900">
                  Testing Overview
                </h3>
              </div>

              <div className="mt-4 flex items-center gap-2">
                {analysis.testing.hasTests ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-amber-500" />
                )}
                <span className="text-sm text-gray-700">
                  {analysis.testing.hasTests
                    ? "Potential test files detected"
                    : "No test files detected"}
                </span>
              </div>

              {analysis.testing.detectedFrameworks.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Testing frameworks
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {analysis.testing.detectedFrameworks.map((framework) => (
                      <span
                        key={framework}
                        className="rounded-md bg-indigo-50 px-2.5 py-1.5 text-sm text-indigo-700"
                      >
                        {framework}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {analysis.testing.evidence.length > 0 && (
                <div className="mt-4 space-y-2">
                  {analysis.testing.evidence.slice(0, 8).map((item) => (
                    <p
                      key={item.path}
                      className="break-all text-xs text-gray-500"
                    >
                      {item.path}
                    </p>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h3 className="font-semibold text-gray-900">Project Structure</h3>

              <div className="mt-4 space-y-3">
                {[
                  {
                    label: "README",
                    value: analysis.projectStructure.hasReadme,
                  },
                  {
                    label: "Package manifest",
                    value: analysis.projectStructure.hasPackageJson,
                  },
                  {
                    label: "Source directory",
                    value: analysis.projectStructure.hasSourceDirectory,
                  },
                  {
                    label: "Test directory",
                    value: analysis.projectStructure.hasTestsDirectory,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className="text-sm text-gray-600">{item.label}</span>
                    {item.value ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-amber-500" />
                    )}
                  </div>
                ))}
              </div>

              {analysis.projectStructure.importantFiles.length > 0 && (
                <div className="mt-5 border-t border-gray-100 pt-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Important files
                  </p>
                  <div className="mt-3 space-y-2">
                    {analysis.projectStructure.importantFiles.map((path) => (
                      <p key={path} className="break-all text-xs text-gray-600">
                        {path}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <p className="text-right text-xs text-gray-400">
            Analyzed {new Date(analysis.analyzedAt).toLocaleString()}
          </p>
        </>
      )}
    </section>
  );
}
