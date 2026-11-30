import HeroAbout from "@/components/sections/HeroAbout";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <HeroAbout />
      <Skills />
      <Projects />
      <Contact />
      <Footer />
    </>
  );
}
