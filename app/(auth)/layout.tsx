import Link from "next/link";
import { PATH } from "../constants/path";
import Image from "next/image";
import Testimonials from "@/components/Testimonials";
import { Toaster } from "@/components/ui/toast";
import { auth } from "@/lib/Better-Auth/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export const instant = false;

const Layout = async ({ children }: { children: React.ReactNode }) => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session?.user) redirect(PATH.HOME);
  return (
    <main className="auth-layout pt-4">
      <section className="auth-left-section scrollbar-hide-default">
        <Link href={PATH.HOME}>
          <Image
            loading="eager"
            src="/Logo/findash.svg"
            alt="Findash_Logo"
            width={140}
            height={32}
            className="w-auto h-8 cursor-pointer"
          />
        </Link>
        <div className="pb-6 lg:pb-8 flex-1 pt-4">{children}</div>
      </section>
      <Testimonials
        authorName="Ethan R."
        authorJob="Retail Investor"
        quote="Findash turned my watchlist into winning list. The alerts are spot-on, and I feel more confident making moves in the market."
      />
      <Toaster />
    </main>
  );
};

export default Layout;
