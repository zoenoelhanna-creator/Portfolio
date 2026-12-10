import Deck from "@/components/Deck";
import WordPanel from "@/components/WordPanel";
import VortexStreet from "@/components/VortexStreet";
import Timeline from "@/components/Timeline";
import { site } from "@/content/site";

// Each scroll inverts the colors and swaps the word; after the last word the page
// scrolls down into the timeline. Edit words in src/content/site.ts and entries in
// src/content/timeline.ts.
export default function Home() {
  const words = [site.name, ...site.words];
  return (
    <Deck
      labels={words}
      panels={words.map((w, i) => <WordPanel key={w} text={w} heading={i === 0} />)}
      overlay={<VortexStreet />}
      after={<Timeline />}
    />
  );
}
