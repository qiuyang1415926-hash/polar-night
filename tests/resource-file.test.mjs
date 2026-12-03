import test from "node:test";
import assert from "node:assert/strict";
const {readableText,matchesResourceFormat,resourceFilePath,resourceExtension,resourceDownloadName,resourceFormat}=await import("../src/lib/cms/resource-file.ts");
const bytes=value=>typeof value==="string"?new TextEncoder().encode(value):new Uint8Array(value);
const zip=[0x50,0x4b,0x03,0x04,0x14,0],ole=[0xd0,0xcf,0x11,0xe0,0xa1,0xb1,0x1a,0xe1,0];

test("resource files: the bytes must agree with the extension",()=>{
 assert.equal(matchesResourceFormat("a.pdf",bytes("%PDF-1.7\n")),true);
 assert.equal(matchesResourceFormat("a.docx",bytes(zip)),true);
 assert.equal(matchesResourceFormat("a.pptx",bytes(zip)),true);
 assert.equal(matchesResourceFormat("a.doc",bytes(ole)),true);
 assert.equal(matchesResourceFormat("a.docx",bytes("%PDF-1.7\n")),false);
 assert.equal(matchesResourceFormat("a.doc",bytes(zip)),false);
 assert.equal(matchesResourceFormat("a.rtf",bytes("{\\rtf1\\ansi")),true);
 assert.equal(matchesResourceFormat("paper.tex",bytes("\\documentclass{article}\n% 中文\n")),true);
 assert.equal(matchesResourceFormat("a.md",bytes("# 标题")),true);
 assert.equal(matchesResourceFormat("a.tex",bytes([0x25,0,0x41])),false);
 assert.equal(matchesResourceFormat("a.txt",bytes([0xff,0xfe,0x41])),false);
 // A multi-byte character cut at the end of the sampled head is still text.
 assert.equal(matchesResourceFormat("a.txt",bytes("好").slice(0,2)),true);
 assert.equal(matchesResourceFormat("a.exe",bytes(zip)),false);
 assert.equal(matchesResourceFormat("a.pdf",bytes("")),false);
});

test("resource files: paths, extensions and download names",()=>{
 const id="0f8fad5b-d9cb-469f-a165-70867728950e";
 for(const extension of ["pdf","docx","tex","md","zip"])assert.equal(resourceFilePath.test(`${id}/${id}.${extension}`),true);
 for(const bad of [`${id}/${id}.exe`,`${id}/${id}.pdf.js`,`../${id}.pdf`,`${id}/${id}`])assert.equal(resourceFilePath.test(bad),false);
 assert.equal(resourceExtension("Thesis.TEX"),"tex");
 assert.equal(resourceExtension("noext"),null);
 assert.equal(resourceFormat("a.pdf").inline,true);
 assert.equal(resourceFormat("a.docx").inline,undefined);
 assert.equal(resourceDownloadName('论文/草稿: "v2"',`${id}/${id}.docx`),"论文 草稿 v2.docx");
 assert.equal(resourceDownloadName("  ",`${id}/${id}.tex`),"resource.tex");
});

test("resource files: text formats become readable content",()=>{
 assert.equal(readableText("a.md",bytes("---\ntitle: x\n---\n# 标题\r\n正文")),"# 标题\n正文");
 assert.equal(readableText("a.txt",bytes("\uFEFF你好")),"你好");
 assert.equal(readableText("a.tex",bytes("\\section{A}")),"```latex\n\\section{A}\n```");
 assert.equal(readableText("a.csv",bytes("a,b\n1,2")),"```\na,b\n1,2\n```");
 assert.equal(readableText("a.pdf",bytes("%PDF-1.7\n")),"");
 assert.equal(readableText("a.txt",bytes([0xff,0xfe])),"");
});

test("resource files: HTML is a sandboxed page, never shown as text or served by storage as HTML",async()=>{
 const {readFileSync}=await import("node:fs");
 assert.equal(resourceFormat("lecture.html").page,true);
 assert.equal(resourceFormat("lecture.html").mime,"text/plain");
 assert.equal(matchesResourceFormat("lecture.html",bytes("<!DOCTYPE html><title>讲义</title>")),true);
 assert.equal(readableText("lecture.html",bytes("<!DOCTYPE html><p>讲义</p>")),"");
 // public/fonts/rounded.css is the copy HTML resources load; keep it identical to the site's own.
 assert.equal(readFileSync("public/fonts/rounded.css","utf8"),readFileSync("src/app/fonts.css","utf8"));
});

test("resource files: .htm is a web page too, and a page is served sandboxed with the helper and font",async()=>{
 assert.equal(resourceFormat("old-page.htm").page,true);
 assert.equal(resourceFilePath.test("00000000-0000-0000-0000-000000000000/11111111-1111-1111-1111-111111111111.htm"),true);
 const {resourcePageResponse}=await import("../src/lib/cms/resource-page.ts");
 const response=resourcePageResponse("﻿<!DOCTYPE html><html><head><title>讲义</title></head><body><p>hi</p></body></html>","no-store");
 assert.match(response.headers.get("Content-Security-Policy"),/^sandbox allow-scripts/);
 assert.equal(response.headers.get("Content-Type"),"text/html; charset=utf-8");
 const html=await response.text();
 assert.ok(html.startsWith("<!DOCTYPE html>"));
 assert.match(html,/<head><script>.*resourcePage/);
 assert.match(html,/rounded\.css"><\/head>/);
});
