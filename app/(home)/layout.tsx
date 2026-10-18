import { SiteChrome } from "@/components/site/site-chrome";

/** Home: header floats transparently over the full-bleed hero. */
export default function HomeLayout({ children }: LayoutProps<"/">) {
  return <SiteChrome overlay>{children}</SiteChrome>;
}
