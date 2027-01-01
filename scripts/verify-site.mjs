import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { load } from 'cheerio';
import sharp from 'sharp';
const production=process.argv.includes('--production');
const origin='https://www.nozdrenkov.com';
const walk=async d=>(await Promise.all((await fs.readdir(d,{withFileTypes:true})).map(e=>e.isDirectory()?walk(path.join(d,e.name)):path.join(d,e.name)))).flat();
const files=await walk('dist');const html=files.filter(f=>f.endsWith('.html'));
let images=0, embeds=0;const budgets=[];
const redirects=new Map((await fs.readFile('dist/_redirects','utf8')).split('\n').filter(l=>l.startsWith('/')).map(l=>l.split(/\s+/)).map(([a,b])=>[a,b]));
const exists=async url=>{const u=new URL(url,origin);if(u.origin!==origin)return;let p=u.pathname;if(redirects.has(p))p=redirects.get(p);const file=path.extname(p)?'dist'+p:path.join('dist',p,'index.html');await fs.access(file);};
const home = load(await fs.readFile('dist/index.html', 'utf8'));
const font = home('link[rel=preload][as=font]').attr('href');
const mask = home('style').text().match(/\/_astro\/brain-mask\.[a-f0-9]+\.webp/)?.[0];
assert(mask && font, 'Missing header assets');
const alpha = file => sharp('dist' + file).extractChannel('alpha').raw().toBuffer();
assert.deepEqual(await alpha(mask), await alpha('/images/site/brain-gray.webp'), 'Logo mask changed');
assert(!home('style').text().includes('.article-contents'), 'Article styles leaked onto homepage');
let maxInlineCSS = 0;
for(const file of html){
 const $=load(await fs.readFile(file,'utf8'));const is404=file.endsWith('/404.html');
 const css = $('style').text();
 assert(css.includes(font) && css.includes(mask), file+' shared assets');
 assert.equal($('link[rel=preload][as=font]').attr('href'), font);
 maxInlineCSS = Math.max(maxInlineCSS, gzipSync(css).length);
 assert.equal($('title').length,1,file+' title');assert($('meta[name=description]').attr('content'),file+' description');
 assert.equal($('meta[name=robots]').attr('content').includes('noindex'),!production||is404,file+' indexing');
 if(!is404){assert.equal($('link[rel=canonical]').length,1,file+' canonical');const canonical=$('link[rel=canonical]').attr('href');assert(canonical.startsWith(origin+'/'));assert.equal($('meta[property="og:url"]').attr('content'),canonical);const schema=JSON.parse($('script[type="application/ld+json"]').text());assert(schema['@graph'].some(n=>n['@type']==='Person'));const page=schema['@graph'].at(-1);if(page['@type']==='BlogPosting'){assert(page.headline&&page.datePublished&&page.dateModified&&page.author);const expected='https://noz.to/'+new URL(canonical).pathname.split('/')[1];assert.equal($('[data-share-url]').attr('data-share-url'),expected);assert.equal($('link[rel=shortlink]').attr('href'),expected);}}
 assert.equal($('script[src^="http"]').length,0,file+' eager third-party script');
 // Template contents are inert; do not mistake deferred frames for live players.
 const deferred=$('template').length; $('template').each((i,e)=>{const content=$(e).html();assert(content && /<(iframe|blockquote)/.test(content),file+' empty embed template');}); embeds+=deferred;$('template').remove();assert.equal($('iframe[src^="http"]').length,0,file+' eager iframe');
 for(const img of $('article img').toArray()){const i=$(img);assert(i.attr('alt')!==undefined,file+' alt missing');if(!i.closest('.youtube-preview').length)assert(i.attr('alt').trim(),file+' empty article alt');assert(Number(i.attr('width'))>0&&Number(i.attr('height'))>0,file+' image dimensions');images++;}
 for(const el of $('[srcset]').toArray()) {
   for(const entry of $(el).attr('srcset').split(',')) await exists(entry.trim().split(/\s+/)[0]);
 }
 for(const el of $('a[href],img[src],source[src],video[poster],link[rel=icon],link[rel=alternate],link[rel=preload]').toArray()) {const value=$(el).attr('href')||$(el).attr('src')||$(el).attr('poster');if(value&&(value.startsWith('/')||value.startsWith(origin+'/')))await exists(value);}
 assert.equal($('footer a[href="/privacy/"]').length,1,file+' privacy');
 assert.equal($('footer a[href="https://github.com/nozdrenkov/nozdrenkov.com/"]').length,1,file+' source');
 if (!production || file==='dist/privacy/index.html') assert(!$.html().includes('static.cloudflareinsights.com'),file+' unexpected beacon');
 for(const el of $('video[data-poster]').toArray()) await exists($(el).attr('data-poster'));
 const js=$('script:not([type="application/ld+json"])').map((i,e)=>$(e).text()).get().join('');const compressed=gzipSync(js).length;assert(compressed<6000,file+' JavaScript budget');budgets.push({page:path.relative('dist',file),htmlGzip:gzipSync(await fs.readFile(file)).length,jsGzip:compressed});
}
const sitemap=load(await fs.readFile('dist/sitemap.xml','utf8'),{xmlMode:true});const locations=sitemap('url > loc').map((i,e)=>sitemap(e).text()).get();assert.equal(locations.length,new Set(locations).size);for(const url of locations)await exists(url);assert(!locations.some(l=>l.includes('404')||l.endsWith('/posts/')));
const sources = (await fs.readdir('src/pages')).filter(name => name.endsWith('.md'));
const expectedPosts = [];
for (const name of sources) {
  const source = await fs.readFile(path.join('src/pages',name),'utf8');
  const url = origin + '/' + path.basename(name,'.md') + '/';
  assert(locations.includes(url), 'Missing sitemap entry ' + url);
  if (/^contentType: "post"$/m.test(source)) expectedPosts.push(url);
}
assert(expectedPosts.length > 0);
assert.equal(redirects.get('/posts/'), '/');
for (const target of redirects.values()) if (target.startsWith('/')) await exists(target);
const rss=load(await fs.readFile('dist/rss.xml','utf8'),{xmlMode:true});assert.deepEqual(rss('item > link').map((_,e)=>rss(e).text()).get().sort(),expectedPosts.sort());rss('item').each((i,e)=>{assert(rss(e).find('title').text());assert(rss(e).find('content\\:encoded').text().length>100);});
const feed=JSON.parse(await fs.readFile('dist/feed.json','utf8'));assert.deepEqual(feed.items.map(p=>p.url).sort(),expectedPosts);
for(const post of feed.items){await exists(post.url);assert(post.content_html.length>100);const slug=new URL(post.url).pathname.split('/')[1];assert((await fs.readFile(`dist/${slug}.md`,'utf8')).includes(post.title));}
const robots=await fs.readFile('dist/robots.txt','utf8');assert.equal(robots.includes('Disallow: /'),!production);
const headers=await fs.readFile('dist/_headers','utf8');assert.equal(headers.includes('X-Robots-Tag: noindex'),!production);
const markdownFiles = files.filter(f=>f.endsWith('.md'));
assert.deepEqual(markdownFiles.sort(),sources.map(name=>'dist/'+name).sort());
for (const file of markdownFiles) {
 const slug=path.basename(file,'.md');
 assert.equal(path.dirname(file),'dist');
 assert(!redirects.has(`/markdown/${slug}.md`));
 assert(headers.includes(`/${slug}.md\n  Content-Type: text/markdown; charset=utf-8\n  Link: <${origin}/${slug}/>; rel="canonical"`));
}
assert(!(await fs.readFile('dist/llms.txt','utf8')).includes('/markdown/'));
// Every public Ghost sitemap URL must still resolve or have a redirect.
const backup=process.env.GHOST_BACKUP;
let legacy=0;if(backup)for(const name of ['sitemap-pages.xml','sitemap-posts.xml','sitemap-tags.xml','sitemap-authors.xml']){const old=load(await fs.readFile(path.join(backup,name),'utf8'),{xmlMode:true});for(const url of old('url > loc').map((i,e)=>old(e).text()).get()){await exists(url);legacy++;}}
const cssFiles=files.filter(f=>f.endsWith('.css'));
const externalCSS = (await Promise.all(cssFiles.map(async f=>gzipSync(await fs.readFile(f)).length))).reduce((a,b)=>a+b,0);
const totalCSS = externalCSS + maxInlineCSS;
assert(totalCSS<6500,'CSS budget');
const fontBytes=(await fs.stat('dist'+font)).size;
assert(fontBytes<23000,'Primary font budget');
console.log(JSON.stringify({cssGzip:totalCSS,fontBytes,mode:production?'production':'preview',htmlPages:html.length,sitemapPages:locations.length,rssPosts:rss('item').length,images,deferredEmbeds:embeds,legacyUrlsChecked:legacy,maxInlineJSGzip:Math.max(...budgets.map(b=>b.jsGzip)),examples:budgets.filter(b=>['index.html','wildflow-coral/index.html','dreamql/index.html'].includes(b.page))},null,2));
