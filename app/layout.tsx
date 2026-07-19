import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'Dental Health - Quality Healthcare',
  description: 'Quality Healthcare - Premium Dental Clinic',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <head>
        <link href="https://db.onlinewebfonts.com/c/1cd1e7d71e048159076fd90b39846902?family=Open+Sauce+One" rel="stylesheet" />
        <link href="https://db.onlinewebfonts.com/c/42acf9aa4a6dc2f2886a3f682e337ead?family=Open+Sauce+One+Bold" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning className="bg-white text-black min-h-screen font-['Open_Sauce_One',-apple-system,BlinkMacSystemFont,sans-serif] antialiased">
        {children}
      </body>
    </html>
  );
}
