import { courses } from "@/lib/eggs";
import AccountView from "./AccountView";
export const metadata = { title: "Mi cuenta", robots: { index: false } };
export default function Account() {
  return <AccountView catalog={courses} />;
}
