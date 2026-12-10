import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Research from "@/components/Research";
import Projects from "@/components/Projects";
import OffTheClock from "@/components/OffTheClock";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6">
        <Hero />
        <About />
        <Research />
        <Projects />
        <OffTheClock />
      </main>
      <Footer />
    </>
  );
}
