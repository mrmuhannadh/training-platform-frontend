'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import { Badge, Bar, Err } from '@/components/ui';
import { api } from '@/lib/api';

export default function ModulePage() {
  const { moduleId } = useParams<{ moduleId: string }>();
  const [m, setM] = useState<any>(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [attempt, setAttempt] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<any>(null);
  const [left, setLeft] = useState<number | null>(null);

  const load = useCallback(() => api.get(`/me/training/${moduleId}`).then(setM).catch((e) => setError(e.message)), [moduleId]);
  useEffect(() => { load(); }, [load]);

  const submit = useCallback(async () => {
    if (!attempt) return;
    try { setResult(await api.post(`/attempts/${attempt.attemptId}/submit`, { answers })); setAttempt(null); load(); } catch (e: any) { setError(e.message); }
  }, [attempt, answers, load]);

  useEffect(() => {
    if (!attempt?.timeLimitMin) { setLeft(null); return; }
    const end = new Date(attempt.startedAt).getTime() + attempt.timeLimitMin * 60000;
    const t = setInterval(() => { const s = Math.round((end - Date.now()) / 1000); setLeft(Math.max(0, s)); if (s <= 0) { clearInterval(t); submit(); } }, 1000);
    return () => clearInterval(t);
  }, [attempt, submit]);

  async function view(x: any) {
    setError('');
    if (x.hasFile) await api.openFile(`/materials/${x.id}/file`).catch((e) => setError(e.message));
    else if (x.videoUrl) window.open(x.videoUrl, '_blank', 'noopener');
    else setOpen(open === x.id ? null : x.id);
  }
  const complete = (id: string) => api.post(`/me/materials/${id}/complete`).then(load).catch((e) => setError(e.message));
  const start = () => { setResult(null); setAnswers({}); api.post(`/quizzes/module/${moduleId}/start`).then(setAttempt).catch((e) => setError(e.message)); };

  if (!m) return <Shell role="EMPLOYEE"><Err msg={error} /></Shell>;

  return (
    <Shell role="EMPLOYEE">
      <Link href="/employee/dashboard" className="text-sm text-brand underline">← My training</Link>
      <div className="mb-1 mt-2 flex items-center gap-3"><h1 className="text-xl font-semibold">{m.title}</h1><Badge value={m.status} /></div>
      {m.description && <p className="mb-3 text-muted">{m.description}</p>}
      <div className="mb-6 max-w-sm"><Bar value={m.progress} /></div>
      <Err msg={error} />

      {!attempt && (
        <section className="panel mb-6">
          <h2 className="mb-3 font-semibold">Materials</h2>
          <ul className="divide-y divide-line">
            {m.materials.map((x: any) => (
              <li key={x.id} className="py-3">
                <div className="flex items-center gap-3">
                  <div className="flex-1"><p className="font-medium">{x.title}</p><p className="text-sm text-muted">{x.type}{x.mandatory ? '' : ' · optional'}</p></div>
                  <button className="btn-ghost" onClick={() => view(x)}>{x.hasFile || x.videoUrl ? 'Open' : open === x.id ? 'Hide' : 'Read'}</button>
                  {x.completed ? <Badge value="COMPLETED" /> : <button className="btn" onClick={() => complete(x.id)}>Mark complete</button>}
                </div>
                {open === x.id && x.content && <div className="mt-3 whitespace-pre-wrap rounded-md bg-paper p-4 text-sm leading-relaxed">{x.content}</div>}
              </li>))}
            {m.materials.length === 0 && <li className="py-3 text-muted">No materials have been added yet.</li>}
          </ul>
        </section>
      )}

      {m.quiz && !attempt && (
        <section className="panel mb-6">
          <h2 className="mb-1 font-semibold">Quiz</h2>
          <p className="mb-3 text-sm text-muted">{m.quiz.questionCount} questions · pass mark {m.quiz.passMark}%{m.quiz.timeLimitMin ? ` · ${m.quiz.timeLimitMin} min` : ''} · attempts used {m.attemptsUsed}/{m.quiz.maxAttempts}</p>
          {m.quizStatus === 'PASSED' ? <p className="text-good">You passed this quiz with {m.bestScore}%.</p>
            : m.quiz.available ? <button className="btn" onClick={start} disabled={m.attemptsUsed >= m.quiz.maxAttempts}>{m.attemptsUsed >= m.quiz.maxAttempts ? 'No attempts left' : m.attemptsUsed ? 'Retake quiz' : 'Start quiz'}</button>
            : <p className="text-sm text-muted">Finish the required materials to unlock the quiz.</p>}
        </section>
      )}

      {attempt && (
        <section className="panel mb-6">
          <div className="mb-4 flex items-center"><h2 className="font-semibold">Attempt {attempt.number}</h2>{left !== null && <span className="ml-auto text-sm tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')} left</span>}</div>
          <ol className="space-y-5">
            {attempt.questions.map((q: any, i: number) => (
              <li key={q.id}><fieldset><legend className="mb-2 font-medium">{i + 1}. {q.text}</legend>
                <div className="space-y-1">{q.options.map((o: string) => (
                  <label key={o} className="flex items-center gap-2 text-sm"><input type="radio" name={q.id} checked={answers[q.id] === o} onChange={() => setAnswers({ ...answers, [q.id]: o })} /> {o}</label>))}</div></fieldset></li>))}
          </ol>
          <button className="btn mt-5" onClick={submit}>Submit answers</button>
        </section>
      )}

      {result && (
        <section className="panel">
          <h2 className="text-lg font-semibold">{result.passed ? 'Passed' : 'Not passed'} — {result.score}%</h2>
          <p className="mb-4 text-sm text-muted">{result.correct} of {result.total} correct · pass mark {result.passMark}% · attempt {result.attemptNumber} of {result.maxAttempts}</p>
          <ul className="space-y-3">{result.review.map((r: any, i: number) => (
            <li key={i} className="rounded-md border border-line p-3 text-sm"><p className="font-medium">{r.question}</p>
              <p className={r.isCorrect ? 'text-good' : 'text-bad'}>Your answer: {r.yourAnswer ?? 'No answer'}</p>
              {r.correctAnswer && !r.isCorrect && <p>Correct answer: {r.correctAnswer}</p>}
              {r.explanation && <p className="text-muted">{r.explanation}</p>}</li>))}</ul>
        </section>
      )}
    </Shell>
  );
}
