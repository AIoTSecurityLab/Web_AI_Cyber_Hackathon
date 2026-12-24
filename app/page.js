import Cta from "@/components/Cta";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Prize from "@/components/Prize";
import Rounds from "@/components/Rounds";
import ScrollMotion from "@/components/ScrollMotion";
import SiteNav from "@/components/SiteNav";
import SmoothScroll from "@/components/SmoothScroll";
import Tracks from "@/components/Tracks";
import { registrationState } from "@/lib/registration-state";

// ปุ่มสมัครเปลี่ยนตามวันที่ จึงสร้างหน้าตอนมีคนเปิด
export const dynamic = "force-dynamic";

export default async function Home({ searchParams }) {
  const state = registrationState((await searchParams).state);
  return (
    <div className="pg">
      <SiteNav state={state} />
      <Hero state={state} />
      <Tracks />
      <Rounds />
      <Prize />
      <Faq />
      <Footer />
      <div className="sb">
        <Cta state={state} size="bar" />
      </div>
      <SmoothScroll />
      <ScrollMotion />
    </div>
  );
}
