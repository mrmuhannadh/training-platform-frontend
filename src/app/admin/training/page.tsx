"use client";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { Badge, Err } from "@/components/ui";
import { api } from "@/lib/api";

export default function Training() {
  const [programs, setPrograms] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [depts, setDepts] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState<string | null>(null);

  const load = () =>
    api
      .get("/programs")
      .then(setPrograms)
      .catch((e) => setError(e.message));
      
  useEffect(() => {
    load();
    api.get("/job-roles").then(setRoles);
    api.get("/departments").then(setDepts);
  }, []);

  async function addProgram(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      await api.post("/programs", {
        title: f.get("title"),
        description: f.get("description") || undefined,
      });
      (e.target as HTMLFormElement).reset();
      load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function addModule(e: FormEvent<HTMLFormElement>, programId: string) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const allRoles = f.get("allRoles") === "on";
    const body: any = {
      programId,
      title: f.get("title"),
      description: f.get("description") || undefined,
      estimatedMinutes: f.get("estimatedMinutes")
        ? Number(f.get("estimatedMinutes"))
        : undefined,
      mandatory: f.get("mandatory") === "on",
      quizRequired: f.get("quizRequired") === "on",
      allRoles,
      roleIds: f.getAll("roleIds"),
      departmentId: f.get("departmentId") || undefined,
    };
    try {
      await api.post("/modules", body);
      setAdding(null);
      setError("");
      load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <Shell role="TEAM_LEADER">
      <h1 className="mb-5 text-xl font-semibold">Training programs</h1>
      <Err msg={error} />
      <form
        onSubmit={addProgram}
        className="panel mb-6 flex flex-wrap items-end gap-3"
      >
        <div className="min-w-[14rem] flex-1">
          <label className="label" htmlFor="ptitle">
            New program
          </label>
          <input
            id="ptitle"
            name="title"
            required
            className="input"
            placeholder="New employee onboarding"
          />
        </div>
        <div className="min-w-[14rem] flex-1">
          <label className="label" htmlFor="pdesc">
            Description (optional)
          </label>
          <input id="pdesc" name="description" className="input" />
        </div>
        <button className="btn">Add program</button>
      </form>

      {programs.length === 0 && (
        <p className="text-muted">
          No programs yet. Add one above, then add modules to it.
        </p>
      )}
      <div className="space-y-6">
        {programs.map((p) => (
          <section key={p.id} className="panel">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold">{p.title}</h2>
                {p.description && (
                  <p className="text-sm text-muted">{p.description}</p>
                )}
              </div>
              <button
                className="btn-ghost"
                onClick={() => setAdding(adding === p.id ? null : p.id)}
              >
                {adding === p.id ? "Cancel" : "Add module"}
              </button>
            </div>

            {adding === p.id && (
              <form
                onSubmit={(e) => addModule(e, p.id)}
                className="mt-4 grid gap-3 rounded-md bg-paper p-4 md:grid-cols-2"
              >
                <div className="md:col-span-2">
                  <label className="label">Module title</label>
                  <input name="title" required className="input" />
                </div>
                <div className="md:col-span-2">
                  <label className="label">Description</label>
                  <input name="description" className="input" />
                </div>
                <div>
                  <label className="label">Estimated minutes</label>
                  <input
                    name="estimatedMinutes"
                    type="number"
                    min={1}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Department (optional)</label>
                  <select name="departmentId" className="input">
                    <option value="">All departments</option>
                    {depts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <fieldset className="md:col-span-2">
                  <legend className="label">Who gets this training</legend>
                  <label className="mb-2 flex items-center gap-2 text-sm">
                    <input type="checkbox" name="allRoles" /> All employees
                  </label>
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    {roles.map((r) => (
                      <label
                        key={r.id}
                        className="flex items-center gap-2 text-sm"
                      >
                        <input type="checkbox" name="roleIds" value={r.id} />{" "}
                        {r.name}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="mandatory" defaultChecked />{" "}
                  Mandatory
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="quizRequired" defaultChecked />{" "}
                  Quiz required
                </label>
                <div className="md:col-span-2">
                  <button className="btn">Create module</button>
                </div>
              </form>
            )}

            <table className="mt-4 w-full">
              <tbody>
                {p.modules.map((m: any) => (
                  <tr key={m.id} className="border-t border-line">
                    <td className="td">
                      <Link
                        href={`/admin/training/${m.id}`}
                        className="font-medium text-brand underline"
                      >
                        {m.title}
                      </Link>
                    </td>
                    <td className="td text-muted">
                      {m.allRoles
                        ? "All employees"
                        : m.roles.map((r: any) => r.jobRole.name).join(", ") ||
                          "—"}
                    </td>
                    <td className="td text-muted">
                      {m._count.materials} materials · {m._count.assignments}{" "}
                      assigned
                    </td>
                    <td className="td text-right">
                      <Badge value={m.status} />
                    </td>
                  </tr>
                ))}
                {p.modules.length === 0 && (
                  <tr>
                    <td className="td text-muted">
                      No modules in this program yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>
        ))}
      </div>
    </Shell>
  );
}
