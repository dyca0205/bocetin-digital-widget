import SiteShell from "@/components/site/SiteShell";
import { fetchSite } from "@/lib/siteFetch";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell initial={await fetchSite()}>{children}</SiteShell>;
}
