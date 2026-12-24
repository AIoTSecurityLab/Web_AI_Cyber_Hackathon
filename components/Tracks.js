import Art from "@/components/Art";
import { tracks } from "@/content/register";
import { tracksHead, trackTopics } from "@/content/tracks";
import { trackArt } from "@/lib/art";

export default function Tracks() {
  return (
    <section id="track">
      <div className="w track-head">
        <h2 className="d h2">{tracksHead}</h2>
      </div>
      <div className="fr">
        {tracks.map((t) => (
          <article key={t.value} style={{ background: `var(--${t.color})` }}>
            <div className="il">
              <Art svg={trackArt[t.color]} viewBox="0 0 340 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true" />
            </div>
            <div className="t">
              <h3 className="d">{t.value}</h3>
              <div className="tag">{t.tagline}</div>
              <ul>
                {(trackTopics[t.value] ?? []).map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
