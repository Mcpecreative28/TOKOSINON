import type { NextConfig } from "next";
const nextConfig: NextConfig = {
 poweredByHeader:false, reactStrictMode:true,
 async redirects(){return [{source:"/admin",destination:"/ruang-senja-7k4m",permanent:false},{source:"/admin/:path*",destination:"/ruang-senja-7k4m/:path*",permanent:false}]},
 async rewrites(){return {beforeFiles:[{source:"/ruang-senja-7k4m",destination:"/admin"},{source:"/ruang-senja-7k4m/:path*",destination:"/admin/:path*"}]}},
 async headers(){return [{source:"/(.*)",headers:[
 {key:"X-Content-Type-Options",value:"nosniff"},{key:"X-Frame-Options",value:"DENY"},
 {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
 {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"},
 {key:"Strict-Transport-Security",value:"max-age=63072000; includeSubDomains; preload"}]}]}
};
export default nextConfig;