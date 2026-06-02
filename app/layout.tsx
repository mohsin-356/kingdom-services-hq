import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ConditionalNavbar } from "@/components/site/ConditionalNavbar";
import { ConditionalFooter } from "@/components/site/ConditionalFooter";
import { CustomCursor } from "@/components/site/CustomCursor";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { SessionProvider } from "@/components/providers/SessionProvider";

export const metadata: Metadata = {
  title: "Kingdom Come Services | Junk Removal & Moving in Jackson, MS",
  description:
    "Professional junk removal, moving, furniture hauling & debris removal in Jackson, Mississippi. 3-man crew, 4 years experience, 130-mile service radius. Free estimates.",
  openGraph: {
    type: "website",
    siteName: "Kingdom Come Services",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="cursor-none" suppressHydrationWarning>
        <CustomCursor />
        <SessionProvider>
          <QueryProvider>
            <div className="flex min-h-screen flex-col bg-background text-foreground">
              <ConditionalNavbar />
              <main className="flex-1">{children}</main>
              <ConditionalFooter />
            </div>
            <Toaster richColors position="top-right" />
          </QueryProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
