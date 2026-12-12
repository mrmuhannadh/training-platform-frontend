"use client";
import { useParams } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { Badge, Err } from "@/components/ui";
import { api } from "@/lib/api";

export default function ModuleAdmin() {
  const { moduleId } = useParams<{ moduleId: string }>();
  const [m, setM] = useState<any>(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [type, setType] = useState("PDF");
  const [busy, setBusy] = useState("");

  const load = useCallback(
    () =>
      api
        .get(`/modules/${moduleId}`)
        .then(setM)
        .catch((e) => setError(e.message)),
    [moduleId],
  );
  useEffect(() => {
    load();
  }, [load]);

  const run = async (label: string, fn: () => Promise<any>) => {
    setBusy(label);
    setError("");
    setNote("");
    try {
      const r = await fn();
      await load();
      return r;
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  };

  async function addMaterial(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    if (!(fd.get("file") as File)?.size) fd.delete("file");
    fd.set("mandatory", fd.get("mandatory") ? "true" : "false");
    const r = await run("material", () =>
      api.post(`/modules/${moduleId}/materials`, fd),
    );
    if (r) {
      form.reset();
      setNote(
        r.textExtracted
          ? "Added. Text was extracted, so this material can be used for AI quizzes."
          : "Added. No text could be extracted, so the AI cannot use it for quizzes. Paste the key text as a text material.",
      );
    }
  }

  async function generate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const r = await run("generate", () =>
      api.post("/quizzes/generate", {
        moduleId,
        numQuestions: Number(f.get("n")),
        difficulty: f.get("difficulty"),
        types: f.getAll("types"),
        passMark: Number(f.get("passMark")),
        timeLimitMin: f.get("timeLimit")
          ? Number(f.get("timeLimit"))
          : undefined,
        maxAttempts: Number(f.get("maxAttempts")),
      }),
    );
    if (r)
      setNote(
        `Generated ${r.generated} questions. Review them below, then publish.`,
      );
  }

  if (!m)
    return (
      <Shell role="TEAM_LEADER">
        <Err msg={error} />
      </Shell>
    );
  const quiz = m.quiz;

  return (
    <Shell role="TEAM_LEADER">
      <p className="text-sm text-muted">{m.program.title}</p>
      <div className="mb-5 flex items-center gap-3">
        <h1 className="text-xl font-semibold">{m.title}</h1>
        <Badge value={m.status} />
        {m.status !== "PUBLISHED" && (
          <button
            className="btn ml-auto"
            disabled={!!busy}
            onClick={() =>
              run("publish", async () => {
                const r = await api.post(`/modules/${moduleId}/publish`);
                setNote(`Published. ${r.assigned} employees newly assigned.`);
              })
            }
          >
            Publish module
          </button>
        )}
      </div>
      <Err msg={error} />
      {note && (
        <p className="mb-4 rounded-md bg-brand-soft px-3 py-2 text-sm">
          {note}
        </p>
      )}

      <section className="panel mb-6">
        <h2 className="mb-3 font-semibold">Learning materials</h2>
        <table className="mb-4 w-full">
          <tbody>
            {m.materials.map((x: any) => (
              <tr key={x.id} className="border-t border-line">
                <td className="td font-medium">{x.title}</td>
                <td className="td text-muted">
                  {x.type}
                  {x.fileName ? ` · ${x.fileName}` : ""}
                </td>
                <td className="td text-muted">
                  v{x.version}
                  {x.mandatory ? "" : " · optional"}
                </td>
                <td className="td text-right space-x-2">
                  {x.fileName && (
                    <button
                      className="btn-ghost"
                      onClick={() => api.openFile(`/materials/${x.id}/file`)}
                    >
                      Open
                    </button>
                  )}
                  <button
                    className="btn-danger"
                    onClick={() =>
                      confirm(`Delete “${x.title}”?`) &&
                      run("del", () => api.del(`/materials/${x.id}`))
                    }
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {m.materials.length === 0 && (
              <tr>
                <td className="td text-muted">
                  Nothing here yet. Add the first material below.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <form
          onSubmit={addMaterial}
          className="grid gap-3 rounded-md bg-paper p-4 md:grid-cols-2"
        >
          <div>
            <label className="label">Title</label>
            <input name="title" required className="input" />
          </div>
          <div>
            <label className="label">Type</label>
            <select
              name="type"
              className="input"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="PDF">
                PDF / Word / PowerPoint / image / video file
              </option>
              <option value="TEXT">Text content</option>
              <option value="VIDEO">Video link</option>
              <option value="LINK">Other link</option>
            </select>
          </div>
          {type === "PDF" && (
            <div className="md:col-span-2">
              <label className="label">File</label>
              <input
                name="file"
                type="file"
                className="input"
                accept=".pdf,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg,.gif,.webp,.mp4,.webm,.mov"
                required
              />
            </div>
          )}
          {type === "TEXT" && (
            <div className="md:col-span-2">
              <label className="label">Content</label>
              <textarea name="content" rows={5} required className="input" />
            </div>
          )}
          {(type === "VIDEO" || type === "LINK") && (
            <div className="md:col-span-2">
              <label className="label">URL</label>
              <input name="videoUrl" type="url" required className="input" />
            </div>
          )}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="mandatory" defaultChecked /> Required
            to complete the module
          </label>
          <div>
            <button className="btn" disabled={busy === "material"}>
              {busy === "material" ? "Uploading…" : "Add material"}
            </button>
          </div>
        </form>
      </section>

      <section className="panel">
        <h2 className="mb-3 font-semibold">Quiz</h2>
        <form
          onSubmit={generate}
          className="grid gap-3 rounded-md bg-paper p-4 md:grid-cols-4"
        >
          <div>
            <label className="label">Questions</label>
            <input
              name="n"
              type="number"
              min={1}
              max={30}
              defaultValue={10}
              className="input"
            />
          </div>
          <div>
            <label className="label">Difficulty</label>
            <select name="difficulty" className="input" defaultValue="MEDIUM">
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
          </div>
          <div>
            <label className="label">Pass mark (%)</label>
            <input
              name="passMark"
              type="number"
              min={1}
              max={100}
              defaultValue={quiz?.passMark ?? 70}
              className="input"
            />
          </div>
          <div>
            <label className="label">Max attempts</label>
            <input
              name="maxAttempts"
              type="number"
              min={1}
              max={20}
              defaultValue={quiz?.maxAttempts ?? 3}
              className="input"
            />
          </div>
          <div>
            <label className="label">Time limit (minutes)</label>
            <input
              name="timeLimit"
              type="number"
              min={1}
              defaultValue={quiz?.timeLimitMin ?? ""}
              className="input"
              placeholder="None"
            />
          </div>
          <fieldset className="md:col-span-2">
            <legend className="label">Question types</legend>
            <label className="mr-4 text-sm">
              <input type="checkbox" name="types" value="MCQ" defaultChecked />{" "}
              Multiple choice
            </label>
            <label className="text-sm">
              <input
                type="checkbox"
                name="types"
                value="TRUE_FALSE"
                defaultChecked
              />{" "}
              True / false
            </label>
          </fieldset>
          <div className="flex items-end">
            <button className="btn w-full" disabled={busy === "generate"}>
              {busy === "generate"
                ? "Generating…"
                : quiz
                  ? "Regenerate with AI"
                  : "Generate with AI"}
            </button>
          </div>
        </form>

        {quiz && (
          <div className="mt-5">
            <div className="mb-3 flex items-center gap-3">
              <Badge value={quiz.status} />
              <span className="text-sm text-muted">
                {quiz.questions.length} questions · pass mark {quiz.passMark}%
              </span>
              {quiz.status !== "PUBLISHED" && (
                <button
                  className="btn ml-auto"
                  onClick={() =>
                    run("qpub", () => api.post(`/quizzes/${quiz.id}/publish`))
                  }
                >
                  Publish quiz
                </button>
              )}
            </div>
            <ol className="space-y-3">
              {quiz.questions.map((q: any, i: number) => (
                <li key={q.id} className="rounded-md border border-line p-3">
                  <div className="flex justify-between gap-3">
                    <p className="font-medium">
                      {i + 1}. {q.text}
                    </p>
                    <span className="space-x-2 whitespace-nowrap">
                      <button
                        className="btn-ghost"
                        onClick={() => {
                          const t = prompt("Edit question text", q.text);
                          if (t)
                            run("q", () =>
                              api.patch(`/questions/${q.id}`, { text: t }),
                            );
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-danger"
                        onClick={() =>
                          run("q", () => api.del(`/questions/${q.id}`))
                        }
                      >
                        Remove
                      </button>
                    </span>
                  </div>
                  <ul className="mt-1 text-sm">
                    {q.options.map((o: string) => (
                      <li
                        key={o}
                        className={
                          o === q.correctAnswer
                            ? "font-medium text-good"
                            : "text-muted"
                        }
                      >
                        {o === q.correctAnswer ? "✓ " : "• "}
                        {o}
                      </li>
                    ))}
                  </ul>
                  {q.explanation && (
                    <p className="mt-1 text-sm text-muted">{q.explanation}</p>
                  )}
                  {q.materialId && (
                    <p className="mt-1 text-xs text-muted">
                      Source:{" "}
                      {m.materials.find((x: any) => x.id === q.materialId)
                        ?.title ?? "material removed"}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>
    </Shell>
  );
}
