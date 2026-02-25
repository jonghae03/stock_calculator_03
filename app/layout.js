import { Inter } from "next/font/google";
import ThemeProvider from "../components/ThemeProvider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata = {
  title: "Yield Calculator — 수익률 시나리오 비교 대시보드",
  description: "현금(원화/달러) + 수익률(%) + 기간(영업일)을 입력하여 단리/복리 수익을 계산하고, 여러 시나리오를 비교 분석하는 대시보드",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className={inter.variable}>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
