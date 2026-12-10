import Deck from "@/components/Deck";
import WordPanel from "@/components/WordPanel";
import VortexStreet from "@/components/VortexStreet";
import { site } from "@/content/site";

// Each scroll inverts the colors and swaps the word. Edit the list in src/content/site.ts.
// (The About, Research, Projects, Off the clock and Contact sections are still in
// src/components and src/content if you want them back.)
export default function Home() {
  const words = [site.name, ...site.words];
  return (
    <Deck
      labels={words}
      panels={words.map((w, i) => <WordPanel key={w} text={w} heading={i === 0} />)}
      overlay={<VortexStreet />}
    />
  );
}
