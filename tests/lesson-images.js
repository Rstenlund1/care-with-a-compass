'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');

// Check real rendered lessons in both chapter engines, including the file on
// disk. Decorative compass marks are handled by the navigation tests.
module.exports=function checkLessonImages(html,chapter){
 const prefix='images/lessons/'+String(chapter).padStart(2,'0')+'-';
 const expected=['banner','a','b'].map(slot=>prefix+slot+'.webp');
 const figures=[...html.matchAll(/<figure\b[^>]*>([\s\S]*?)<\/figure>/gi)];
 assert.equal(figures.length,3,'Chapter '+chapter+' needs three captioned illustrations');
 const sources=figures.map(([,body])=>{
  const images=body.match(/<img\b[^>]*>/gi)||[];
  assert.equal(images.length,1,'Expected one image in each Chapter '+chapter+' figure');
  const src=images[0].match(/\bsrc="([^"]+)"/)?.[1].split('?')[0];
  const alt=images[0].match(/\balt="([^"]+)"/)?.[1].trim();
  const caption=body.match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i)?.[1]
   .replace(/<small\b[^>]*>[\s\S]*?<\/small>/g,'').replace(/<[^>]+>/g,'').trim();
  assert(alt,'Missing alternative text in '+src);
  assert(caption,'Missing caption in '+src);
  return src;
 });
 assert.deepEqual(sources,expected);
 for(const src of sources){
  const file=path.join(__dirname,'..',src);
  assert(fs.existsSync(file)&&fs.statSync(file).isFile(),'Missing lesson image '+src);
  const bytes=fs.readFileSync(file);
  assert(bytes.length>12&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP','Expected WebP image '+src);
 }
};
