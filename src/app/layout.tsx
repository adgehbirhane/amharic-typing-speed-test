import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const abyssinicaSIL = localFont({
  src: "../../public/fonts/AbyssinicaSIL-Regular.ttf",
  variable: "--font-amharic",
  display: "swap",
});

const notoSansEthiopic = localFont({
  src: "../../public/fonts/NotoSansEthiopic-VariableFont.ttf",
  variable: "--font-ethiopic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "አማርኛን በፍጥነት እንጻፍ",
  description: "Practice your Amharic typing skills and improve your speed and accuracy with authentic Amharic text samples.",
  keywords: "amharic, typing, test, speed, accuracy, ethiopian, language",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${abyssinicaSIL.variable} ${notoSansEthiopic.variable} antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider>
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}