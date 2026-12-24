import { APP, HUB, LAND, REVIEW, type Kind } from "@app/core";
import { Install } from "./Install";
import { LandingSky } from "./LandingSky";

const ROWS: Kind[] = ["day", "week", "month", "quarter", "year"];

export default function Home() {
  return <main className="land">
    <LandingSky />
    <div className="land-copy">
      <p className="small">{LAND.sky}</p>
      <p className="brand">{APP.name}</p>
      <h1>{APP.line}</h1>
      <p>{LAND.lead}</p>
      <p>{HUB.yearNeed}</p>
      <a className="btn" href="/app/sign-in">{HUB.enter}</a>
      <a className="quiet" href="/app/sign-in">{HUB.haveAccount}</a>
      <Install />
      <ol className="land-rows">
        {ROWS.map((kind) => { const open = REVIEW[kind].opens; return <li key={kind}><span className="land-mark" aria-hidden="true" /><div><strong>{REVIEW[kind].name}</strong><span>{REVIEW[kind].minutes}. {open.startsWith("Opens ") ? open : `Opens ${open}.`}</span></div></li>; })}
      </ol>
    </div>
  </main>;
}
