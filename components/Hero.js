import Art from "@/components/Art";
import Cta from "@/components/Cta";
import Lines from "@/components/Lines";
import ResumeLink from "@/components/ResumeLink";
import { captions, facts, site } from "@/content/site";
import { heroHorse } from "@/lib/art";

export default function Hero({ state }) {
  return (
    <header id="top">
      <div className="stage">
        <div className="ht">
          <h1 className="d">
            <Lines text={site.title} />
          </h1>
          <p className="q">
            <Lines text={site.question} />
          </p>
          <div className="cta">
            <Cta state={state} />
            {state === "open" && <ResumeLink />}
          </div>
          <ul className="fl">
            {facts.map((f) => (
              <li key={f.label} className={f.lead ? "lg" : undefined}>
                {f.lead ? <>{f.label}<b>{f.short}</b></> : f.short}
              </li>
            ))}
          </ul>
        </div>
        <div className="hz">
          <Art svg={heroHorse} viewBox="40 0 720 726" role="img" aria-label={site.horseAlt} />
        </div>
        <div className="caps">
          {captions.map((text, i) => (
            <p key={text} className={`d c${i + 1}`}>
              <Lines text={text} />
            </p>
          ))}
        </div>
        <div className="facts">
          {facts.map((f) => (
            <div key={f.label} className={f.accent ? "op1" : undefined}>
              {f.label}
              <b>{f.value}</b>
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}
