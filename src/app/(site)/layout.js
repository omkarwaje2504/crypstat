import Header from "@/components/Header";
import { getCurrentUser } from "@/lib/session";

export default async function SiteLayout({ children }) {
  const user = await getCurrentUser();
  return (
    <>
      <Header user={user ? { name: user.firstName || "user", imageUrl: user.imageUrl } : null} />
      {children}
    </>
  );
}
