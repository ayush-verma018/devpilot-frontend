import {
  AlertTriangle,
  CheckCircle2,
  FileCode2,
  Network,
  ArrowDownRight,
  ArrowUpRight,
} from "lucide-react";
import type { DependencyGraphSummary } from "../../services/github.service";

interface DependencyIntelligenceProps {
  graph: DependencyGraphSummary;
  scanComplete: boolean;
}

export default function DependencyIntelligence({
  graph,
  scanComplete,
}: DependencyIntelligenceProps) {
  const mostConnectedFiles = [...graph.nodes]
    .sort(
      (a, b) =>
        b.dependencyCount +
        b.dependentCount -
        (a.dependencyCount + a.dependentCount),
    )
    .slice(0, 8);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Network className="h-5 w-5 text-indigo-600" />
        <h3 className="font-semibold text-gray-900">Dependency Intelligence</h3>
      </div>

      {/* Coverage notice */}
      <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50 p-3">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <p className="text-xs leading-relaxed text-blue-800">
          Dependency analysis covers the successfully scanned source files and
          resolved relative imports only.
          {!scanComplete &&
            " The repository scan was limited, so some dependencies may be missing."}
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-2 text-gray-500">
            <FileCode2 className="h-4 w-4" />
            <span className="text-xs">Source Files</span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">
            {graph.totalFiles}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-2 text-gray-500">
            <Network className="h-4 w-4" />
            <span className="text-xs">Internal Dependencies</span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">
            {graph.totalDependencies}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center gap-2 text-gray-500">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-xs">Circular Dependencies</span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">
            {graph.circularDependenciesCount}
          </p>
        </div>
      </div>

      {/* Most connected files */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <h4 className="font-semibold text-gray-900">Most Connected Files</h4>
        <p className="mt-1 text-xs text-gray-500">
          Files ranked by their incoming and outgoing dependency connections.
        </p>

        {mostConnectedFiles.length === 0 ? (
          <p className="mt-4 text-sm text-gray-500">
            No source files were available for dependency analysis.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {mostConnectedFiles.map((file) => (
              <div key={file.path} className="rounded-lg bg-gray-50 p-3">
                <p className="break-all text-sm font-medium text-gray-800">
                  {file.path}
                </p>

                <div className="mt-3 flex flex-wrap gap-4">
                  <span className="inline-flex items-center gap-1.5 text-xs text-gray-600">
                    <ArrowUpRight className="h-3.5 w-3.5 text-indigo-600" />
                    {file.dependencyCount} dependencies
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-gray-600">
                    <ArrowDownRight className="h-3.5 w-3.5 text-purple-600" />
                    {file.dependentCount} dependents
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Circular dependencies */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-center gap-2">
          {graph.circularDependenciesCount > 0 ? (
            <AlertTriangle className="h-5 w-5 text-amber-600" />
          ) : (
            <CheckCircle2 className="h-5 w-5 text-green-600" />
          )}
          <h4 className="font-semibold text-gray-900">
            Circular Dependency Analysis
          </h4>
        </div>

        {graph.circularDependencies.length === 0 ? (
          <p className="mt-3 text-sm text-gray-600">
            No circular dependencies were detected in the analyzed files.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {graph.circularDependencies.map((cycle, index) => (
              <div
                key={`${index}-${cycle.files.join("-")}`}
                className="rounded-lg border border-amber-200 bg-amber-50 p-4"
              >
                <p className="mb-3 text-xs font-semibold text-amber-800">
                  Dependency Cycle {index + 1}
                </p>

                <div className="space-y-2">
                  {cycle.files.map((path, fileIndex) => (
                    <div
                      key={`${path}-${fileIndex}`}
                      className="flex items-start gap-2"
                    >
                      <span className="mt-0.5 text-xs font-medium text-amber-700">
                        {fileIndex + 1}.
                      </span>
                      <p className="break-all text-xs text-amber-900">{path}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
