import Art from "@/components/Art";
import Cta from "@/components/Cta";
import { nav, site } from "@/content/site";
import { runnerHorse } from "@/lib/art";

export default function SiteNav({ state }) {
  return (
    <div className="bar">
      <div className="w">
        <nav className="nav" aria-label="เมนูหลัก">
          <a href="#top" className="d brand">{site.name}</a>
          <span className="sp" />
          {nav.map((n) => (
            <a key={n.href} className="l" href={n.href}>{n.label}</a>
          ))}
          <Cta state={state} size="short" />
        </nav>
      </div>
      <div className="rail" aria-hidden="true">
        <Art svg={runnerHorse} className="run" viewBox="40 0 720 726" width="38" height="38" />
      </div>
    </div>
  );
}
