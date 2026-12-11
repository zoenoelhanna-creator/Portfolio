import Deck from "@/components/Deck";
import WordPanel from "@/components/WordPanel";
import VortexStreet from "@/components/VortexStreet";
import ToolsMarquee from "@/components/ToolsMarquee";
import ProjectsSection from "@/components/ProjectsSection";
import ResumeSection from "@/components/ResumeSection";
import ContactSection from "@/components/ContactSection";
import { site } from "@/content/site";

// Each scroll inverts the colors and swaps the word; after the last word the page
// scrolls down into the projects. Edit words in src/content/site.ts and projects in
// src/content/projects.ts.
export default function Home() {
  const words = [site.name, ...site.words];
  return (
    <Deck
      labels={words}
      panels={words.map((w, i) => <WordPanel key={w} text={w} heading={i === 0} />)}
      overlay={<VortexStreet />}
      after={
        <>
          <ToolsMarquee />
          <ProjectsSection />
          <ResumeSection />
          <ContactSection />
        </>
      }
    />
  );
}
