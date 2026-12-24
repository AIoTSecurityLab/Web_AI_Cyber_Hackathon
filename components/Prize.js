import { prize } from "@/content/rounds";

export default function Prize() {
  return (
    <section id="prize">
      <div className="w">
        <h2>{prize.head}</h2>
        <div className="d big">{prize.total}</div>
        <div className="pz">
          {prize.places.map((p) => (
            <div key={p.label}>
              <b className="d">{p.amount}</b>
              <span>{p.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
