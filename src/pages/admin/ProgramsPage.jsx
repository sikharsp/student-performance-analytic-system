
import ProgramsManagement from "../../components/admin/ProgramsManagement";

export default function ProgramsPage() {
  return (
    <div>
      <p className="text-sm font-medium text-cyan-400">
        ADMINISTRATION
      </p>

      <h1 className="mt-2 text-3xl font-bold">
        Programs Management
      </h1>

      <p className="mb-8 mt-2 text-sm text-slate-400">
        Create, update, and manage the academic programs offered
        by your institution.
      </p>

      <ProgramsManagement />
    </div>
  );
}
