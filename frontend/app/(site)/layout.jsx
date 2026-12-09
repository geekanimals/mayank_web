import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";

/* Public website pages share the navbar and footer (the admin panel does not) */
export default function SiteLayout({ children }) {
  return (
    <div className="site-root">
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
