import { footer } from "@/content/site";

export default function Footer() {
  return (
    <footer>
      <div className="w ft">
        <div>
          <div className="d org">{footer.organizer}</div>
          <div>{footer.contact}</div>
        </div>
        <div className="sponsors">
          {footer.sponsors.map((s) => (
            <div key={s}>{s}</div>
          ))}
        </div>
      </div>
    </footer>
  );
}
