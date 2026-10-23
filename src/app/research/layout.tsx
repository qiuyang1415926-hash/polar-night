import {requireMemberPage} from "@/lib/auth/member";
export default async function MemberLayout({children}:{children:React.ReactNode}){await requireMemberPage("/research");return <>{children}</>;}
