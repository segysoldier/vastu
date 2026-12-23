import type { Metadata } from "next";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
import "./style.css";

const title="Vaastu For Happy Life | Delhi · Since 2004";
const description="Meet Dr. Niisshu Jain and Acharya Punit J Jain. Explore Vaastu for homes and businesses, astrology, numerology and personal readings in Delhi.";
export const metadata:Metadata={
  title,description, robots:{index:false,follow:false},
  metadataBase:new URL("http://localhost:4176"),
  openGraph:{title,description,images:[{url:"/founders.webp",alt:"Dr. Niisshu Jain and Acharya Punit J Jain"}]},
  icons:{icon:"/logo.webp"}
};
const business={"@context":"https://schema.org","@type":"LocalBusiness",name:"Vaastu For Happy Life",foundingDate:"2004",address:{"@type":"PostalAddress",streetAddress:"26, Top Floor, West Mukherjee Nagar",addressLocality:"Delhi",addressCountry:"IN"}};
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="en-IN"><body><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(business)}}/>{children}</body></html>
}
