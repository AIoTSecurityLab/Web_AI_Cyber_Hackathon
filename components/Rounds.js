import Lines from "@/components/Lines";
import { rounds } from "@/content/rounds";

export default function Rounds() {
  return (
    <section id="round">
      {rounds.map((r, i) => (
        <div key={r.name} className={`hf ${i === 0 ? "on" : "os"}`}>
          <h2 className="d">{r.head}</h2>
          <h3>
            <span>{r.no}</span>
            <b className="d">{r.name}</b>
          </h3>
          <p>
            <Lines text={r.when} />
          </p>
          {r.criteria.map(([label, percent]) => (
            <div className="rw" key={label}>
              <span>{label}</span>
              <span className="pk" aria-hidden="true">
                {Array.from({ length: Math.round(percent / 5) }, (_, n) => (
                  <i key={n} />
                ))}
              </span>
              <b>{percent}%</b>
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}
