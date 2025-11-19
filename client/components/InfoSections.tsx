export default function InfoSections() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <span>⚡</span> Quick Tips
        </h3>
        <ul className="space-y-3">
          <li className="flex gap-2">
            <span className="text-gray-400">→</span>
            <span className="text-sm text-gray-700">
              Always prioritize critical cases (severity 8-10)
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-gray-400">→</span>
            <span className="text-sm text-gray-700">
              Check patient age for pediatric requirements
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-gray-400">→</span>
            <span className="text-sm text-gray-700">
              Verify department assignment before service
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-gray-400">→</span>
            <span className="text-sm text-gray-700">
              Use search to find treated patient history
            </span>
          </li>
        </ul>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <span>🏥</span> Department Info
        </h3>
        <ul className="space-y-3">
          <li className="flex gap-2">
            <span className="text-gray-400">→</span>
            <span className="text-sm text-gray-700">
              <strong>Emergency:</strong> Immediate care, triage required
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-gray-400">→</span>
            <span className="text-sm text-gray-700">
              <strong>Cardiology:</strong> Heart & circulation specialists
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-gray-400">→</span>
            <span className="text-sm text-gray-700">
              <strong>Neurology:</strong> Nervous system disorders
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-gray-400">→</span>
            <span className="text-sm text-gray-700">
              <strong>Surgery:</strong> Surgical procedures & recovery
            </span>
          </li>
        </ul>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <span>📋</span> System Guidelines
        </h3>
        <ul className="space-y-3">
          <li className="flex gap-2">
            <span className="text-gray-400">→</span>
            <span className="text-sm text-gray-700">
              Serve patients in order of severity/timestamp
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-gray-400">→</span>
            <span className="text-sm text-gray-700">
              Update patient status when service begins
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-gray-400">→</span>
            <span className="text-sm text-gray-700">
              Keep treated records for medical audit trail
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-gray-400">→</span>
            <span className="text-sm text-gray-700">
              Clear queue only after shift completion
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
