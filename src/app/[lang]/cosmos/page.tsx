import { PageIntro } from "@/components/page-intro";
import { CosmicAddress } from "@/components/cosmos/cosmic-address";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
export async function generateMetadata({params}:{params:LangParams}) { const { t } = await getTranslator(params); return { title: t("宇宙坐标", "Your Place in the Cosmos") }; }
export default async function Cosmos({params}:{params:LangParams}) {
  const { t } = await getTranslator(params);
  return <><PageIntro number="✦" english="COSMOS" title={t("宇宙坐标", "Your place in the cosmos")} description={t("你此刻在宇宙中移动多快，你看到的星光有多老，以及哪一束光和你同龄。", "How fast you are moving through space right now, how old the starlight is, and which light is exactly your age.")} /><CosmicAddress /></>;
}
