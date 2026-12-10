import Deck from "@/components/Deck";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Research from "@/components/Research";
import Projects from "@/components/Projects";
import OffTheClock from "@/components/OffTheClock";
import Contact from "@/components/Contact";

// Panels alternate white → black → white… automatically.
// Reorder or remove sections here; labels show in the top menu.
const sections = [
  { label: "Home", content: <Hero /> },
  { label: "About", content: <About /> },
  { label: "Research", content: <Research /> },
  { label: "Projects", content: <Projects /> },
  { label: "Off the clock", content: <OffTheClock /> },
  { label: "Contact", content: <Contact /> },
];

export default function Home() {
  return <Deck labels={sections.map((s) => s.label)} panels={sections.map((s) => s.content)} />;
}
