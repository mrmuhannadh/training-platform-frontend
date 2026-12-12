"use client";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Err } from "@/components/ui";

export default function Register() {
  const [roles, setRoles] = useState<any[]>([]);
  const [depts, setDepts] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => {
    api
      .get("/job-roles")
      .then(setRoles)
      .catch(() => undefined);
    api
      .get("/departments")
      .then(setDepts)
      .catch(() => undefined);
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = Object.fromEntries(new FormData(e.currentTarget)) as any;

    if (!f.jobRoleId) delete f.jobRoleId;
    if (!f.departmentId) delete f.departmentId;
    try {
      setDone((await api.post("/auth/register", f)).message);
    } catch (err: any) {
      setError(err.message);
    }
  }

  if (done)
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="panel max-w-sm space-y-3">
          <h1 className="text-xl font-semibold">You’re registered</h1>
          <p className="text-sm">{done}</p>
          <Link className="btn-ghost" href="/login">
            Back to sign in
          </Link>
        </div>
      </div>
    );

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <form onSubmit={submit} className="panel w-full max-w-md space-y-4">
        <h1 className="text-xl font-semibold">Create your account</h1>
        <div>
          <label className="label" htmlFor="fullName">
            Full name
          </label>
          <input id="fullName" name="fullName" required className="input" />
        </div>
        <div>
          <label className="label" htmlFor="email">
            Company email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="input"
          />
        </div>
        <div>
          <label className="label" htmlFor="employeeId">
            Employee ID
          </label>
          <input id="employeeId" name="employeeId" required className="input" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="jobRoleId">
              Job role
            </label>
            <select id="jobRoleId" name="jobRoleId" className="input">
              <option value="">Select…</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="departmentId">
              Department
            </label>
            <select id="departmentId" name="departmentId" className="input">
              <option value="">Select…</option>
              {depts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              minLength={8}
              required
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="confirmPassword">
              Confirm password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              minLength={8}
              required
              className="input"
            />
          </div>
        </div>
        <p className="text-sm text-muted">
          A Team Leader reviews your job role and activates your account.
        </p>
        <Err msg={error} />
        <button className="btn w-full">Register</button>
        <p className="text-sm text-muted">
          Already registered?{" "}
          <Link href="/login" className="text-brand underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
