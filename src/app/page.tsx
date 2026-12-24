import Hero from "@/components/sections/Hero";
import AboutSamples from "@/components/about/AboutSamples";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <Hero />
      <AboutSamples />
      <Skills />
      <Projects />
      {/* clips Contact's planet horizon, which can sink into the footer and below the page bottom */}
      <div className="relative overflow-hidden">
        <Contact />
        <Footer />
      </div>
    </>
  );
}
