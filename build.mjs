import {readFileSync, writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {fileURLToPath} from 'node:url';
const local = file => fileURLToPath(new URL(file,import.meta.url));
const read = file => readFileSync(local(file),'utf8').replace(/\r\n/g,'\n');
const parts = ['core','model','car','world','land','render','drive','dash','audio','ui'];
const js = parts.map(name => read('src/'+name+'.js')).join('');
new Script(js, {filename: 'twilight-drive.js'});
const page = read('src/page.html');
const slot = '/* TWILIGHT_GAME */';
if (page.split(slot).length!==2 || /<\/script\b/i.test(js)) throw new Error('检查网页模板的插入标记和脚本结束标签');
const html=page.replace(slot,()=>js);
if(process.argv.includes('--check')){
  if (html!==read('index.html')) throw new Error('入口文件和源码不一致。请先检查修改，再运行 node build.mjs');
  console.log('入口文件与源码一致，已通过语法检查。');
}else{
  writeFileSync(local('index.html'),html,'utf8');
  console.log('已生成 index.html，可在浏览器打开。');
}
