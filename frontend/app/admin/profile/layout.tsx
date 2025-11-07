import ProfileTabs from "@/components/profile/ProfileTabs";
import ToasNotification from "@/components/ui/ToasNotification";

export default async function ProfileLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
        <ProfileTabs />
            {children}
        <ToasNotification />
    </>
  );
}
