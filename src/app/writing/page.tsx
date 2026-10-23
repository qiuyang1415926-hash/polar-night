import {isElainaPost} from "@/lib/elaina";
import {PageIntro} from "@/components/page-intro";
import {WritingList} from "@/components/writing-list";
import {getPublishedArticles} from "@/lib/cms/public";
export const dynamic="force-dynamic";
export const metadata={title:"文字之间"};
export default async function Writing(){const articles=(await getPublishedArticles()).filter(post=>!isElainaPost(post));return <><PageIntro number="01" english="WRITING" title="文字之间" description="A place for passing thoughts to stay a little longer."/><WritingList articles={articles}/><aside className="margin-note">写作不是为了给每一个问题找到答案，<br/>有时只是为了让问题更清晰一点。</aside></>;}
