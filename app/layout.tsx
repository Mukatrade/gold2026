import type { Metadata } from "next";
import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import "@/index.css";

export const metadata: Metadata = {
  title: "MukaTrade - Business Management Platform",
  description: "Professional business management and offer matching platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>
          <header className="fixed top-0 right-0 z-50 p-4">
            <SignedOut>
              <SignInButton mode="modal">
                <button className="btn-gold mr-2">Sign In</button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="btn-tech">Sign Up</button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <UserButton />
            </SignedIn>
          </header>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
