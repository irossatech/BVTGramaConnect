(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[523],{5135:(t,a,e)=>{"use strict";e.r(a),e.d(a,{default:()=>d});var o=e(7876),s=e(8847),n=e.n(s),r=e(9924);let i=n()(()=>e.e(199).then(e.bind(e,4199)),{loadableGenerated:{webpack:()=>[4199]},ssr:!1}),l=`
:root{--blue-900:#0D3B7A;--green-600:#1F8A3B;--orange-500:#E9791E;--text-heading:#0A2550;--font-latin:"Rubik","Noto Sans Telugu",sans-serif;--font-telugu:"Nunito Sans","Noto Sans Telugu",sans-serif}
body{margin:0;background:#F6F8F3;font-family:"Nunito Sans","Noto Sans Telugu",sans-serif;color:#17212e;font-size:14px}
a{color:#0D3B7A}a:hover{color:#0A2550}
input,textarea,select,button{font-family:inherit}
/* Cursor: the arrow everywhere; the hand on links and buttons; the text cursor only where you type. */
body{cursor:default}
a[href],button:not(:disabled),[role=button],summary,label[for],select{cursor:pointer}
input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),textarea,[contenteditable=true]{cursor:text}
table{border-collapse:collapse}
/* Scrollbars stay hidden; lists and tables still scroll by wheel, trackpad, touch and keyboard. */
*{scrollbar-width:none}*::-webkit-scrollbar{display:none}
@keyframes sa-fade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
/* Micro-interactions: quick press feedback on buttons, a soft hover on table rows, smooth field focus. Inline styles still win. */
:root{--ease-out:cubic-bezier(.16,1,.3,1)}
button{transition:transform .12s var(--ease-out),background-color .15s ease,border-color .15s ease,color .15s ease,box-shadow .2s ease,opacity .15s ease}
button:not(:disabled):active{transform:scale(.97)}
input,select,textarea{transition:border-color .15s ease,box-shadow .15s ease}
input:focus,select:focus,textarea:focus{box-shadow:0 0 0 3px rgba(13,59,122,.12)}
/* Keyboard focus is always visible; disabled buttons say so. */
button:focus-visible,a:focus-visible{outline:2px solid #0D3B7A;outline-offset:2px}
.sa-side button:focus-visible{outline-color:#fff}
button:disabled{cursor:not-allowed!important}
/* Side bar: the logo and the note stay, only the list between them scrolls, with no shadow at its edges.
   The page you are on is the one white row. */
.sa-side{background:#0A2550;color:#fff;display:flex;flex-direction:column;min-height:0}
.sa-side-head{display:flex;align-items:center;gap:12px;height:64px;box-sizing:border-box;padding:0 12px 0 24px;flex-shrink:0}
.sa-side-close{display:none}
.sa-side-list{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:12px 12px 16px;display:flex;flex-direction:column;gap:18px}
.sa-side-group{display:flex;flex-direction:column;gap:2px;flex-shrink:0}
.sa-side-label{padding:0 12px 6px;font-size:12px;font-weight:600;color:#a9b8cd}
.sa-navb{display:flex;align-items:center;gap:12px;width:100%;height:38px;padding:0 12px;border:0;border-radius:10px;background:transparent;color:#e3e9f2;cursor:pointer;text-align:left;font-size:14px;font-weight:600;flex-shrink:0}
.sa-navb svg{flex-shrink:0}
.sa-navb span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sa-navb b{min-width:22px;height:20px;padding:0 6px;box-sizing:border-box;border-radius:999px;background:#F28C38;color:#0A2550;font:700 12px/20px 'Rubik',sans-serif;text-align:center;flex-shrink:0}
.sa-navb[aria-current]{background:#fff;color:#0A2550;font-weight:700}
@media (hover:hover){.sa-navb:not([aria-current]):hover{background:rgba(255,255,255,.1);color:#fff}}
.sa-side-foot{padding:14px 12px 16px 24px;border-top:1px solid rgba(255,255,255,.12);font-size:12px;line-height:1.6;color:#a9b8cd;flex-shrink:0}
/* A short laptop screen: the rows keep their room and the list scrolls; the note gives its place to the list. */
@media (min-width:901px) and (max-height:860px){.sa-side-foot{display:none}}
/* Seen only when the keyboard reaches it. */
.sa-skip{position:fixed;top:12px;left:12px;z-index:80;height:44px;padding:0 18px;border:0;border-radius:10px;background:#fff;color:#0A2550;font-size:14px;font-weight:700;box-shadow:0 6px 24px rgba(10,37,80,.3);cursor:pointer}
.sa-skip:not(:focus){clip-path:inset(50%);width:1px;height:1px;padding:0;overflow:hidden}
/* Dashboard: every second day under the chart, ending with today. */
.sa-chart-days>div:nth-child(odd){visibility:hidden}
@media (max-width:360px){.sa-chart-days>div:nth-child(4n){visibility:hidden}}
/* Dashboard: the numbers and the Needs attention lines open a list. */
.sa-dash-open{transition:background-color .12s ease}.sa-dash-open:focus-visible{outline-offset:-2px}
@media (hover:hover){.sa-dash-open:hover{background:#f5f8fc!important}}
tbody tr{transition:background-color .12s ease}
@media (hover:hover){tbody tr:hover{background-color:#f5f8fc}}
.sa-search{transition:border-color .15s,background-color .15s}.sa-search:focus-within{border-color:#0D3B7A!important;background:#fff!important}.sa-search input:focus{box-shadow:none}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
/* Tables at every width: pills (role, category, status), headers, dates and numbers stay on one line;
   names and titles may wrap. A table wider than its card scrolls inside the card. */
.sa-content td span[style*="999px"]{white-space:nowrap;display:inline-block}
.sa-content th{white-space:nowrap}
/* Many columns: closer together, so the last one stays in sight on a laptop. */
@media (min-width:1221px){.sa-close th,.sa-close td{padding-left:11px!important;padding-right:11px!important}.sa-close th:first-child,.sa-close td:first-child{padding-left:16px!important}}
.sa-content td[style*="tabular-nums"]{white-space:nowrap}
.sa-content div:has(> table){overflow-x:auto!important;overscroll-behavior-x:contain}
/* Phones and tablets: the side bar becomes a drawer behind the menu button, splits stack, a table without sa-stack scrolls sideways. */
.sa-scrim{display:none}
/* A row that opens its panel: a clear keyboard focus ring (every width). */
.sa-content tr[tabindex]:focus-visible{outline:2px solid #0D3B7A;outline-offset:-2px}
/* Referral tree: ranks lift on hover and press in; the picked rank's link draws down; its officials rise in turn. */
@keyframes sa-grow{from{transform:scaleY(0)}to{transform:none}}
.sa-tree-node,.sa-tree-card{transition:transform .16s cubic-bezier(.23,1,.32,1),background-color .16s ease-out,border-color .16s ease-out,box-shadow .16s ease-out}
@media (hover:hover){.sa-tree-node:not([aria-pressed=true]):hover{border-color:#8fa3ba!important}.sa-tree-card:not([aria-pressed=true]):hover{border-color:#b7c4d3!important;box-shadow:0 4px 12px rgba(10,37,80,.08)!important}.sa-tree-opt[aria-checked=false]:hover{color:#0A2550!important;background:#e7ecf2!important}}
.sa-tree-node:active{transform:scale(.98)}.sa-tree-card:active{transform:scale(.99)}
.sa-tree-link{transform-origin:top;animation:sa-grow .2s cubic-bezier(.23,1,.32,1) both}
.sa-icon-act{transition:background .15s,border-color .15s}@media (hover:hover){.sa-icon-act:hover{background:var(--h)!important;border-color:currentColor!important}}.sa-icon-act:focus-visible{outline:2px solid #0D3B7A;outline-offset:2px}.sa-tree-rise{animation:sa-fade .22s cubic-bezier(.23,1,.32,1) both}
@media (max-width:900px){
.sa-shell{grid-template-columns:minmax(0,1fr)!important}
.sa-side{position:fixed;top:0;bottom:0;left:0;width:min(280px,85vw);z-index:70;transform:translateX(-100%);visibility:hidden;transition:transform .25s var(--ease-out),visibility 0s .25s}
.sa-shell.is-open .sa-side{transform:none;visibility:visible;transition:transform .25s var(--ease-out);box-shadow:10px 0 40px rgba(0,0,0,.25)}
.sa-shell.is-open .sa-scrim{display:block;position:fixed;inset:0;z-index:65;border:0;background:rgba(10,37,80,.45);animation:sa-fade .15s ease-out}
.sa-burger{display:flex!important}
.sa-side-close{display:flex;align-items:center;justify-content:center;width:44px;height:44px;border:0;border-radius:10px;background:transparent;color:#fff;cursor:pointer;flex-shrink:0}
.sa-navb{height:44px;font-size:15px}
.sa-top{padding:0 12px!important;gap:8px!important}
.sa-title{font-size:17px!important}
.sa-search{width:auto!important;flex:0 1 200px;min-width:0}
.sa-content{padding:16px 16px 32px!important;gap:16px!important}
.sa-content div:has(> table){overflow-x:auto!important;overscroll-behavior-x:contain;background:linear-gradient(to left,#fff 30%,rgba(255,255,255,0)) right/24px 100% no-repeat local,radial-gradient(farthest-side at 100% 50%,rgba(10,37,80,.18),transparent) right/12px 100% no-repeat scroll,#fff!important}
.sa-content table{width:max-content!important;min-width:100%!important}
.sa-content th,.sa-content td{white-space:nowrap}
.sa-content td.sa-c-full{white-space:normal;min-width:240px;max-width:320px}
/* A small table that fits its panel: names wrap instead of the last column scrolling out of sight. */
.sa-content .sa-fit table{width:100%!important}
.sa-cols{grid-template-columns:minmax(0,1fr)!important}
.sa-cols-head{display:none!important}
.sa-cols>div:first-child:has(> img){display:none}
}
@media (max-width:1220px){
/* Tables on phones, tablets and small windows (below this width a table no longer fits beside the side bar): each row is a short block, nothing to scroll sideways. sa-main takes a whole line, sa-first and
   sa-end share the first one, sa-tick and sa-go sit in the corners, sa-acts goes right, sa-top, sa-up and sa-later change the order, sa-grow and sa-mid fill the line up to the button at its end; data-l names a bare value. */
.sa-content div:has(>table.sa-stack){background:#fff!important;overflow:hidden!important}
.sa-content table.sa-stack,.sa-stack>tbody,.sa-stack>tbody>tr>td{display:block;width:auto!important;min-width:0!important}
.sa-stack>thead,.sa-stack>colgroup{display:none}
.sa-stack>tbody>tr{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:14px 16px;position:relative;border-top:1px solid #f3f5f8}
.sa-stack.sa-in>tbody>tr{padding:12px 0}
.sa-stack>tbody>tr:first-child{border-top:0!important}
.sa-stack>tbody>tr>td{padding:0!important;border:0!important;max-width:100%!important;white-space:normal!important;text-align:left!important;overflow-wrap:anywhere}
.sa-stack>tbody>tr>td:empty,.sa-stack>tbody>tr>td.sa-wide{display:none}
.sa-stack>tbody>tr>td.sa-main{flex:1 1 100%}
.sa-stack>tbody>tr>td.sa-first{flex:1 1 60%;order:-2}
.sa-stack>tbody>tr>td.sa-end{order:-1;margin-left:auto;align-self:flex-start}
.sa-stack>tbody>tr>td.sa-acts{margin-left:auto}
.sa-stack>tbody>tr>td.sa-top{order:-2}.sa-stack>tbody>tr>td.sa-up{order:-1}.sa-stack>tbody>tr>td.sa-later{order:1}.sa-stack>tbody>tr>td.sa-grow{flex:1 1 calc(100% - 100px)}.sa-stack>tbody>tr>td.sa-mid{flex:1 1 calc(100% - 240px)}
/* Two short lines in one cell read as one. */
.sa-stack>tbody>tr>td.sa-flat>span{display:inline!important;margin-right:6px}
.sa-stack>tbody>tr>td.sa-go{position:absolute;right:16px;top:14px}
.sa-stack>tbody>tr:has(>.sa-go)>td.sa-main{padding-right:26px!important}
.sa-stack>tbody>tr>td[data-l]::before{content:attr(data-l) " ";font:400 13px "Nunito Sans","Noto Sans Telugu",sans-serif;color:#647182}
.sa-stack>tbody>tr>td.sa-tick{position:absolute;left:16px;top:14px}
.sa-stack:has(>thead input)>tbody>tr{padding-left:48px}
.sa-stack>thead:has(input){display:block;background:#f7f9fb;border-bottom:1px solid #eef2f6}
.sa-stack>thead:has(input)>tr{display:block}
.sa-stack>thead:has(input) th{display:none}
.sa-stack>thead:has(input) th:first-child{display:flex;align-items:center;gap:12px;width:auto!important;padding:10px 16px!important}
.sa-stack>thead:has(input) th:first-child::after{content:"Select all";font-weight:600}
}
/* Notifications: a soft hover on rows; on phones the list is a full-width sheet under the top bar. */
@media (hover:hover){.sa-notif-row:hover{background:#eef4fb!important}}
@media (max-width:600px){.sa-notif{position:fixed!important;top:64px!important;left:8px!important;right:8px!important;width:auto!important}}
@media (max-width:600px){.sa-me,.sa-search{display:none!important}}
/* Phones: filters two per row, chart dates every other day, geography rows wrap. */
@media (max-width:700px){
.sa-kpis{grid-template-columns:repeat(2,minmax(0,1fr))!important}
.sa-kpis>:last-child:nth-child(odd){grid-column:1/-1}
.sa-bar>select,.sa-bar>input{flex:1 1 calc(50% - 6px);min-width:0!important;width:auto!important}
.sa-chart{gap:4px!important}
/* The search box takes a line of its own; a searchable list is as wide as a filter. */
.sa-bar>label:has(>input[type=search]){flex:1 1 100%!important;max-width:none!important;margin-left:0!important}
.sa-bar>span:empty{display:none}
.sa-bar>div:not([role]){flex:1 1 calc(50% - 6px)!important;min-width:0!important}
/* A page's sections share one line. */
.sa-seg{display:flex!important;width:100%;box-sizing:border-box;flex-wrap:nowrap!important;overflow-x:auto}
.sa-seg>button{flex:1 0 auto;justify-content:center;padding:0 8px!important;font-size:13px!important;white-space:nowrap}
/* A small table of numbers: closer columns, and names wrap, so the last column stays in sight. */
.sa-content .sa-tight th:not(:first-child),.sa-content .sa-tight td:not(:first-child){padding-left:8px!important}
.sa-content .sa-tight td:first-child{white-space:normal}
/* A line with its own buttons (services, categories, banners): they go under its name. */
.sa-line{flex-wrap:wrap}
.sa-ad>button:first-of-type{width:96px!important}.sa-ad>div:not(.sa-line-acts){flex:1 1 120px!important;min-width:0!important}
.sa-line>.sa-line-acts{order:1;flex:1 1 100%!important;width:auto!important;text-align:left!important}
.sa-geo-row{flex-wrap:wrap;padding-top:4px;padding-bottom:8px}
.sa-geo-row>button:nth-child(2){flex:1 1 calc(100% - 40px)!important}
.sa-geo-acts{flex-basis:100%;flex-wrap:wrap;padding-left:36px}
.sa-geo-row>button:nth-child(2)>span:nth-child(3){display:none}
.sa-geo-row>button:nth-child(2)>span:nth-child(2){white-space:normal!important;overflow:visible!important}
/* Referral tree on phones: a line down the left from All officials, one row per rank, one official per row. */
.sa-tree-root{justify-content:flex-start!important}
.sa-tree-stub,.sa-tree-branch{display:none!important}
.sa-tree-ranks{grid-template-columns:minmax(0,1fr)!important;row-gap:8px;padding:10px 0 20px 40px!important}
.sa-tree-ranks>li{position:relative}
.sa-tree-ranks>li::before{content:"";position:absolute;left:-20px;top:-10px;width:20px;height:calc(50% + 11px);box-sizing:border-box;border:solid #cfd8e3;border-width:0 0 2px 2px;border-bottom-left-radius:10px}
.sa-tree-ranks>li:not(:last-child)::after{content:"";position:absolute;left:-20px;top:0;bottom:0;width:2px;background:#cfd8e3}
.sa-tree-node{height:48px!important;flex-direction:row-reverse!important;justify-content:space-between!important;padding:0 16px!important}
.sa-tree-node>span:first-child{font-size:18px!important}
.sa-tree-node>span:last-child{font-size:14px!important;text-align:left!important}
.sa-tree-tools{width:100%}
.sa-tree-tools>label{max-width:none!important;min-width:0!important}
.sa-tree-tools input{height:44px!important}
.sa-tree-tools>div>button{width:44px!important;height:44px!important}
.sa-tree-tools [role=group]{top:50px!important}
.sa-tree-opt{min-height:44px}
.sa-tree-cards{grid-template-columns:minmax(0,1fr)!important;gap:10px!important}
}
@media (max-width:900px){
.sa-geo-form{display:none}
.sa-geo-form.is-open{display:block;position:fixed!important;inset:0;top:0!important;max-height:none!important;z-index:55;border-radius:0!important;background:rgba(10,37,80,.45);padding:16px;overflow-y:auto;animation:sa-fade .15s ease-out}
}
@keyframes sa-slide{from{transform:translateX(40px);opacity:0}to{transform:none;opacity:1}}
`;function p(){return(0,o.jsxs)(o.Fragment,{children:[(0,o.jsx)(r.A,{css:l,title:"Grama Connect – Console",robots:"noindex, nofollow"}),(0,o.jsx)(i,{})]})}function d(){return(0,o.jsx)(p,{})}},7737:(t,a,e)=>{"use strict";e.d(a,{A:()=>o});let o={apiBase:"/api/v1",siteUrl:"https://www.gramaconnect.com",androidApkUrl:"/downloads/bvt-grama-connect.apk",playStoreUrl:"",appStoreUrl:""}},7833:(t,a,e)=>{(window.__NEXT_P=window.__NEXT_P||[]).push(["/console",function(){return e(5135)}])},9924:(t,a,e)=>{"use strict";e.d(a,{A:()=>l});var o=e(7876),s=e(7328),n=e.n(s),r=e(7737);let i=["tokens/colors.css","tokens/typography.css","tokens/spacing.css"];function l({css:t,styles:a=[],title:e,description:s,robots:p,path:d="/",jsonLd:c,siteName:h,imageAlt:m,fonts:f}){let x=r.A.siteUrl,b=[...i.map(t=>"/_ds/grama-connect/"+t),"/fonts/fonts.css",...a],u=b.map(t=>`@import url("${t}");`).join("");return(0,o.jsxs)(n(),{children:[(0,o.jsx)("meta",{name:"viewport",content:"width=device-width, initial-scale=1"},"viewport"),e?(0,o.jsx)("title",{children:e}):null,(0,o.jsx)("link",{rel:"icon",type:"image/webp",href:"/assets/logo-mark-96.webp"}),(0,o.jsx)("link",{rel:"apple-touch-icon",href:"/assets/logo-mark.png"}),(0,o.jsx)("meta",{name:"theme-color",content:"#0D3B7A"}),b.map(t=>(0,o.jsx)("link",{rel:"preload",as:"style",href:t},t)),f?.map(t=>(0,o.jsx)("link",{rel:"preload",as:"font",type:"font/woff2",href:t,crossOrigin:""},t)),p?(0,o.jsx)("meta",{name:"robots",content:p}):null,s?(0,o.jsxs)(o.Fragment,{children:[(0,o.jsx)("meta",{name:"description",content:s}),(0,o.jsx)("meta",{property:"og:type",content:"website"}),(0,o.jsx)("meta",{property:"og:site_name",content:h}),(0,o.jsx)("meta",{property:"og:locale",content:"te_IN"}),(0,o.jsx)("meta",{property:"og:locale:alternate",content:"en_IN"}),(0,o.jsx)("meta",{property:"og:title",content:e}),(0,o.jsx)("meta",{property:"og:description",content:s})]}):null,s&&x?(0,o.jsxs)(o.Fragment,{children:[p?null:(0,o.jsx)("link",{rel:"canonical",href:x+d}),(0,o.jsx)("meta",{property:"og:url",content:x+d}),(0,o.jsx)("meta",{property:"og:image",content:x+"/assets/og-image.jpg"}),(0,o.jsx)("meta",{property:"og:image:width",content:"1200"}),(0,o.jsx)("meta",{property:"og:image:height",content:"630"}),(0,o.jsx)("meta",{property:"og:image:alt",content:m}),(0,o.jsx)("meta",{name:"twitter:card",content:"summary_large_image"}),c?(0,o.jsx)("script",{type:"application/ld+json",dangerouslySetInnerHTML:{__html:JSON.stringify(c).replace(/</g,"\\u003c")}}):null]}):null,(0,o.jsx)("style",{dangerouslySetInnerHTML:{__html:u+t}})]})}}},t=>{t.O(0,[522,636,593,792],()=>t(t.s=7833)),_N_E=t.O()}]);