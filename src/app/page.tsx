
import Navbar from "../components/Navbar";
import Slider from "../components/Slider";
import ProcessTimeline from "../components/ProcessTimeline";
import FeaturedProducts from "../components/FeaturedProducts";
import Testimonials from "../components/Testimonials";
import Giftcard from "../components/Giftcard";
import ApprovedComments from "../components/ApprovedComments";
import RecuerdaCarousel from "../components/RecuerdaCarousel";
import EtiquetasCarousel from "../components/EtiquetasCarousel";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <div id="home" className="flex flex-col min-h-screen bg-zinc-50 dark:bg-black">
      <Navbar />
      <Slider />
      <ProcessTimeline />
      <RecuerdaCarousel />      
      <FeaturedProducts />
      <Testimonials />
      <Giftcard />
      <ApprovedComments />    
      <EtiquetasCarousel />  
      <Footer />
    </div>
  );
}
