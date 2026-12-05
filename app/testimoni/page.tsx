import type {Metadata} from "next";
import {getPublicTestimonials} from "@/lib/testimonials-data";
import {TestimonialBrowser} from "@/components/testimonial-browser";
export const metadata:Metadata={title:"Testimoni"};
export const dynamic="force-dynamic";
export const runtime="nodejs";
export default async function Testimonials(){
  const {items,average,count,ratingCounts}=await getPublicTestimonials();
  return <TestimonialBrowser items={items} average={average} count={count} ratingCounts={ratingCounts} siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY??""}/>;
}
