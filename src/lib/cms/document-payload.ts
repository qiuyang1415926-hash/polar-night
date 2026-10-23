import {documentTitle,type DocumentBody} from "./documents";
export function documentRow(document:DocumentBody){
 const title=documentTitle(document.data);
 const description="description" in document.data?document.data.description:"identity" in document.data?document.data.identity:title;
 return {title,excerpt:(description.trim()||title).slice(0,500),category:`cms:${document.kind}`,body:JSON.stringify(document),published_on:"date" in document.data?document.data.date:new Date().toISOString().slice(0,10)};
}
