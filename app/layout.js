import "./globals.css";

export const metadata = {
  title: "Exam Admin",
  description: "Quiz ingestion and review",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
