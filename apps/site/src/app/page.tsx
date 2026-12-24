import { APP, HUB } from "@app/core";
import { Install } from "./Install";

export default function Home() {
  return <main>
    <svg className="arc" viewBox="0 0 150 62" aria-hidden="true"><path d="M27 56A48 48 0 0 1 123 56" fill="none" stroke="#6fa5a2" strokeWidth="1.4" strokeDasharray="0.5 5" strokeLinecap="round" /><path d="M8 56H142" stroke="#6fa5a2" strokeWidth="1.4" /><circle cx="75" cy="8" r="9" fill="#ff8d69" /></svg>
    <p className="brand">{APP.name}</p><h1>{APP.line}</h1><p>Each evening, review today against the goals you set: what got done, what moved, and what tomorrow will do. That adds up to a picture of your year.</p>
    <p>{HUB.yearNeed}</p>
    <a className="btn" href="/app/sign-in">{HUB.enter}</a>
    <a className="quiet" href="/app/sign-in">{HUB.haveAccount}</a>
    <Install />
  </main>;
}
