// dist/ 웹 빌드를 파일 하나(dist/page.html)로 합친다.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const dir = 'dist/_expo/static/js/web/';
let js = readFileSync(dir + readdirSync(dir).find((f) => f.endsWith('.js')), 'utf8');
js = js.replace(/"\/(assets\/[^"]+\.ttf)"/g, (_, f) => `"data:font/ttf;base64,${readFileSync('dist/' + f, 'base64')}"`);
if (js.includes('"/assets/')) throw new Error('합치지 못한 파일이 있어요');
js = js.replace(/<\/script/gi, '<\\/script');
writeFileSync('dist/page.html', `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>반찬요일 앱 시제품</title>
<meta name="claude:search" content="직접 만든 냉장 반찬을 받을 요일을 골라 주문하는 쇼핑 앱 시제품. 반찬 목록, 검색, 상세, 장바구니, 주문과 취소, 가게용 조리표를 눌러볼 수 있다. 노란색과 보라색 화면에 칸이 나뉜 반찬통 그림이 있다. 음식 배달, 식품몰, 쇼핑 앱 데모.">
<style>html,body{height:100%;margin:0;background:#2F1B3C}body{overflow:hidden;word-break:keep-all}#root{display:flex;height:100%;flex:1}:focus-visible{outline:3px solid #C92A1B;outline-offset:2px}</style>
</head><body><div id="root"></div><script>${js}</script></body></html>`);
