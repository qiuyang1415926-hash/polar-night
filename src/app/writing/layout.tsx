import {requireMemberPage} from "@/lib/auth/member";
export default async function MemberLayout({children}:{children:React.ReactNode}){await requireMemberPage("/writing");return <>{children}</>;}
