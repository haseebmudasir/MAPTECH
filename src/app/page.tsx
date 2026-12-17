import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Products } from "@/components/sections/Products";
import { Showcase } from "@/components/sections/Showcase";
import { House } from "@/components/sections/House";
import { Stats } from "@/components/sections/Stats";
import { CallToAction } from "@/components/sections/CallToAction";
import { InterestProvider } from "@/lib/interest";

export default function Home() {
  return (
    <InterestProvider>
      <Navbar />
      <main id="main">
        <Hero />
        <About />
        <Stats />
        <Products />
        <House />
        <Showcase />
        <CallToAction />
      </main>
      <Footer />
      <WhatsAppButton />
    </InterestProvider>
  );
}
