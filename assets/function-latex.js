// Convert a bounded subset of LaTeX to the existing safe arithmetic parser.
export function latexExpression(source) {
 if(source.length>240)return source;
 let s=source.trim().replace(/^\$+|\$+$/g,'').replace(/\\(?:left|right)/g,'').replace(/\\[,;! ]/g,' ');
 function group(at){while(/\s/.test(s[at]||'')&&at<s.length)at++;if(s[at]!=='{')return null;let depth=1,end=at+1;while(end<s.length&&depth){if(s[end]==='{')depth++;if(s[end]==='}')depth--;end++;}return depth?null:{text:s.slice(at+1,end-1),end};}
 let out='';
 for(let i=0;i<s.length;){
  const cmd=s.slice(i).match(/^\\(dfrac|tfrac|frac|sqrt)\b/);
  if(cmd){let start=i+cmd[0].length,index=null;if(cmd[1]==='sqrt'&&s[start]==='['){const end=s.indexOf(']',start);if(end>=0){index=s.slice(start+1,end);start=end+1;}}
   const a=group(start),b=a&&cmd[1]!=='sqrt'?group(a.end):null;
   if(a&&(cmd[1]==='sqrt'||b)){out+=cmd[1]==='sqrt'?(index?`((${latexExpression(a.text)})^(1/(${latexExpression(index)})))`:`sqrt(${latexExpression(a.text)})`):`((${latexExpression(a.text)})/(${latexExpression(b.text)}))`;i=b?b.end:a.end;continue;}
  }
  out+=s[i++];
 }
 return out.replace(/\\(sin|cos|tan|sen|ln|log|exp|abs|pi)\b/g,'$1').replace(/\\(?:cdot|times)/g,'*').replace(/\\div/g,'/').replace(/\\(?:lvert|rvert|vert)/g,'|').replaceAll('{','(').replaceAll('}',')');
}
