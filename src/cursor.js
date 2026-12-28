// Native cursors keep the pointer aligned during scroll, zoom and drag.
const face=(hover)=>'url("data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
<path d="M2 2L27 15 17 17 12 28Z" fill="#071427" stroke="#050c1d" stroke-width="3" stroke-linejoin="round"/>
<path d="M2 2L27 15 17 17 12 28Z" fill="${hover?'#79fff2':'#ffcb74'}" stroke="#fff9dc" stroke-width="1.25" stroke-linejoin="round"/>
<path d="M3 3L17 17 12 26Z" fill="${hover?'#1091ad':'#c66237'}"/><path d="M4 4L17 17 26 15Z" fill="#fff7cb"/>
<path d="M6 6L19 14 15 15 13 19Z" fill="#19203a"/>
<path d="M22 18L26 23 22 29 18 23Z" fill="${hover?'#ffda81':'#64faeb'}" stroke="#152038" stroke-width="1.4"/>
</svg>`)+ '") 2 2, ';
const css=document.createElement('style');
css.textContent=`@media (any-pointer:fine) and (forced-colors:none){
 html,body,body :where(.g,.wpanel,dialog,main,section){cursor:${face(false)}default}
 body :is(button:not(:disabled),a[href],select,input[type=checkbox],input[type=range],summary,[role=switch]):not(.moveTile,.sizeTile){cursor:${face(true)}pointer!important}
 body textarea,body input:is([type=text],[type=email],[type=password],[type=number],:not([type])){cursor:text}
 body button:disabled{cursor:not-allowed}
}`;
document.head.append(css);
