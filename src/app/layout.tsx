import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "AbroadJobRoute",
    template: "%s | AbroadJobRoute",
  },
  description: "Evidence-based international career intelligence.",
};

// Some browser extensions (Bitdefender Anti-tracker and similar) inject marker
// attributes into the server-rendered HTML before React hydrates, which React
// reports as a hydration mismatch. Strip them until hydration has settled.
const stripInjectedAttributes = `(function(){
var p=["bis_","__processed"];
function s(n){if(n.nodeType!==1)return;for(var i=n.attributes.length-1;i>=0;i--){var a=n.attributes[i].name;for(var j=0;j<p.length;j++){if(a.indexOf(p[j])===0){n.removeAttribute(a);break}}}}
function w(n){s(n);if(n.nodeType===1){var c=n.children;for(var i=0;i<c.length;i++)w(c[i])}}
var o=new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type==="attributes")s(m.target);else for(var k=0;k<m.addedNodes.length;k++)w(m.addedNodes[k])}});
o.observe(document.documentElement,{subtree:true,childList:true,attributes:true});
function d(){w(document.documentElement);setTimeout(function(){o.disconnect()},1000)}
if(document.readyState==="complete")d();else window.addEventListener("load",d);
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full bg-slate-50 antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: stripInjectedAttributes }} />
      </head>
      <body className="min-h-full" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
