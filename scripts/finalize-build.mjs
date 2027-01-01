import fs from 'node:fs/promises';
import path from 'node:path';
import { load } from 'cheerio';
import sharp from 'sharp';
import { readingAssets } from './reading-assets.mjs';
import Turndown from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

const origin = 'https://www.nozdrenkov.com';
const indexable = process.env.PUBLIC_SITE_INDEXABLE === 'true';
const absolute = value => new URL(value, origin).href;
const xml = value => String(value ?? '').replace(/[<>&"']/g, ch => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[ch]));
const walk = async dir => (await Promise.all((await fs.readdir(dir, {withFileTypes:true})).map(e => e.isDirectory() ? walk(path.join(dir,e.name)) : path.join(dir,e.name)))).flat();
const sources = new Map();
for (const name of (await fs.readdir('src/pages')).filter(n => n.endsWith('.md'))) {
  const source = await fs.readFile(`src/pages/${name}`, 'utf8');
  const fm = {};
  for (const line of source.split('---')[1].trim().split('\n')) {
    const match = line.match(/^(\w+):\s*(.*)$/);
    if (match) { try { fm[match[1]] = JSON.parse(match[2]); } catch { fm[match[1]] = match[2]; } }
  }
  sources.set(`/${fm.slug}/`, fm);
}
const files = await walk('dist');
const assets = await readingAssets(files);
const td = new Turndown({headingStyle:'atx',codeBlockStyle:'fenced'}); td.use(gfm);
const entries = [];
for (const file of files.filter(f=>f.endsWith('.html'))) {
  const route = '/' + path.relative('dist',file).replace(/index\.html$/, '').replace(/\\/g,'/');
  const fm = sources.get(route);
  const $ = load(await fs.readFile(file,'utf8'));
  const canonical = absolute(route);
  const is404 = route === '/404.html';
  const isPost = fm?.contentType === 'post';
  const head = $('head');
  const meta = (key,value,property=false) => { const attr=property?'property':'name'; head.find(`meta[${attr}="${key}"]`).remove(); head.append($('<meta>').attr(attr,key).attr('content',value)); };
  $('link[rel=canonical]').remove();
  if (!is404) head.append($('<link>').attr({rel:'canonical',href:canonical}));
  meta('robots', indexable && !is404 ? 'index, follow, max-image-preview:large' : 'noindex, nofollow');
  meta('author','Sergei Nozdrenkov');
  if(isPost) head.append($('<link>').attr({rel:'shortlink',href:`https://noz.to/${encodeURIComponent(fm.slug)}`}));
  meta('og:url',canonical,true); meta('og:type',isPost?'article':'website',true); meta('og:site_name','Sergei Nozdrenkov',true); meta('og:locale','en_GB',true);
  const title=$('title').text(), description=$('meta[name=description]').attr('content');
  meta('description',description); meta('og:description',description,true);
  if(fm) fm.description=description;
  meta('twitter:title',title); meta('twitter:description',description);
  const image=$('meta[property="og:image"]').attr('content');
  meta('twitter:card',image?'summary_large_image':'summary');
  if (image) {
    meta('twitter:image',image);
    const imageURL=new URL(image);
    if(imageURL.origin===origin) {
      const dimensions=await sharp(path.join('dist',imageURL.pathname)).metadata();
      meta('og:image:width',dimensions.width,true); meta('og:image:height',dimensions.height,true); meta('og:image:type','image/webp',true);
      if(fm?.featureImageAlt) meta('og:image:alt',fm.featureImageAlt,true);
    }
  }
  head.append($('<link>').attr({rel:'alternate',type:'application/rss+xml',title:'Sergei Nozdrenkov — RSS',href:absolute('/rss.xml')}));
  head.append($('<link>').attr({rel:'alternate',type:'application/feed+json',title:'Sergei Nozdrenkov — JSON Feed',href:absolute('/feed.json')}));
  $('style').each((_, el) => $(el).text(assets.rewrite($(el).text())));
  head.find('meta[charset]').after($('<link>').attr({rel:'preload',as:'font',type:'font/woff2',fetchpriority:'high',crossorigin:'anonymous',href:assets.fontUrl}));
  const author={'@type':'Person','@id':absolute('/about/#person'),name:'Sergei Nozdrenkov',url:absolute('/about/')};
  const site={'@type':'WebSite','@id':absolute('/#website'),url:origin+'/',name:'Sergei Nozdrenkov',inLanguage:'en',publisher:{'@id':author['@id']}};
  const page={'@type':isPost?'BlogPosting':route==='/about/'?'AboutPage':route==='/connect/'?'ContactPage':route==='/'||route.startsWith('/tag/')||route.startsWith('/author/')?'CollectionPage':'WebPage','@id':canonical+'#page',url:canonical,[isPost?'headline':'name']:fm?.title || title,description,inLanguage:'en',isPartOf:{'@id':site['@id']},author:{'@id':author['@id']}};
  if(fm?.publishedAt) { page.datePublished=fm.publishedAt; meta('article:published_time',fm.publishedAt,true); }
  if(fm?.updatedAt) { page.dateModified=fm.updatedAt; meta('article:modified_time',fm.updatedAt,true); }
  if(isPost) {page.mainEntityOfPage=canonical; if(image)page.image=[image];}
  if(!is404)head.append($('<script type="application/ld+json"></script>').text(JSON.stringify({'@context':'https://schema.org','@graph':[author,site,page]}).replace(/</g,'\\u003c')));
  // A lead image within the first few text blocks should not be lazy loaded.
  const lead=$('#article-body').children().slice(0,3).find('img').first();
  if(lead.length)lead.attr('loading','eager').attr('fetchpriority','high');
  const body=$('#article-body');
  // Include the contents before first paint, even without JavaScript.
  const headings=body.find('h2');
  const contents=$('.article-contents');
  if(contents.length && headings.length>1) {
    contents.removeAttr('hidden');
    const list=contents.find('ol');
    headings.each((i,el)=>{
      const id=$(el).attr('id') || 'section-'+(i+1);
      $(el).attr('id',id);
      list.append($('<li>').append($('<a>').attr('href','#'+id).text($(el).text())));
    });
  }
  if(fm) {
    const clean=load(body.html() || '',null,false);
    clean('script,style').remove();
    clean('a[href],img[src]').each((i,el)=>{for(const attr of ['href','src']){const value=clean(el).attr(attr);if(value)clean(el).attr(attr,new URL(value,canonical).href);}});
    clean('img').removeAttr('srcset').removeAttr('sizes').removeAttr('fetchpriority').removeAttr('loading');
    clean('iframe').remove(); clean('video').each((i,el)=>{const src=clean(el).find('source').attr('src');clean(el).replaceWith(clean('<a>Watch video</a>').attr('href',absolute(src)));});
    const markdown=`# ${fm.title}\n\nBy Sergei Nozdrenkov\n\n${fm.publishedAt ? `Published: ${fm.publishedAt}\n\n` : ''}Canonical: ${canonical}\n\n${td.turndown(clean.html())}\n`;
    await fs.writeFile(`dist/${fm.slug}.md`,markdown);
    head.append($('<link>').attr({rel:'alternate',type:'text/markdown',title:'Markdown',href:absolute(`/${fm.slug}.md`)}));
    entries.push({route,canonical,fm,html:clean.html(),markdown});
  }
  // Keep third-party embeds inert until clicked; their ordinary links remain crawlable.
  $('iframe[src*="youtube.com/embed/"]').each((i,el)=>{
    const frame=$(el);const id=new URL(frame.attr('src')).pathname.split('/').pop();
    frame.attr('src',frame.attr('src').replace('www.youtube.com','www.youtube-nocookie.com'));
    const wrapper=$('<div class="deferred-embed youtube-preview"></div>');
    wrapper.append($('<img>').attr({src:`/images/embeds/${id}.webp`,alt:'',width:'480',height:'360',loading:'lazy',decoding:'async'}));
    wrapper.append($('<button type="button" data-load-embed hidden></button>').text('▶ Play video').attr('aria-label',`Play: ${frame.attr('title') || 'YouTube video'}`));
    wrapper.append(`<template>${$.html(frame)}</template>`);
    frame.replaceWith(wrapper);
  });
  $('script[src*="instagram.com/embed.js"]').remove();
  $('blockquote.instagram-media').each((i,el)=>{
    const quote=$(el); const wrapper=$('<div class="deferred-embed instagram-preview"></div>');
    wrapper.append($('<button type="button" data-load-embed hidden>Load Instagram post</button>'));
    wrapper.append(`<template>${$.html(quote)}</template>`);quote.replaceWith(wrapper);
  });
  // Keep speculative photo downloads behind the font on constrained links.
  $('article .kg-image-card img[loading=lazy]').attr('fetchpriority','low');
  $('video').each((i,el)=>{
    const video=$(el); if(video.find('source').attr('src')?.includes('wildflowcoral')){
      video.attr({'data-poster':'/images/embeds/coral-poster.webp',width:'832',height:'516',preload:'none','aria-label':'Rotating 3D model of a coral reef'});
    }
  });
  await fs.writeFile(file,$.html());
}
const posts=entries.filter(e=>e.fm.contentType==='post').sort((a,b)=>Date.parse(b.fm.publishedAt)-Date.parse(a.fm.publishedAt));
const cdata=s=>'<![CDATA['+s.replace(/]]>/g,']]]]><![CDATA[>')+']]>';
const rss=`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Sergei Nozdrenkov</title><link>${origin}/</link><description>Articles by Sergei Nozdrenkov.</description><language>en-gb</language><atom:link href="${origin}/rss.xml" rel="self" type="application/rss+xml"/>${posts.map(p=>`<item><title>${xml(p.fm.title)}</title><link>${p.canonical}</link><guid isPermaLink="true">${p.canonical}</guid><pubDate>${new Date(p.fm.publishedAt).toUTCString()}</pubDate><description>${xml(p.fm.description)}</description><content:encoded>${cdata(p.html)}</content:encoded></item>`).join('')}</channel></rss>`;
await fs.writeFile('dist/rss.xml',rss);
await fs.writeFile('dist/feed.json',JSON.stringify({version:'https://jsonfeed.org/version/1.1',title:'Sergei Nozdrenkov',home_page_url:origin+'/',feed_url:origin+'/feed.json',language:'en',authors:[{name:'Sergei Nozdrenkov',url:origin+'/about/'}],items:posts.map(p=>({id:p.canonical,url:p.canonical,title:p.fm.title,content_html:p.html,summary:p.fm.description,date_published:p.fm.publishedAt,date_modified:p.fm.updatedAt}))},null,2));
const routes=files.filter(f=>f.endsWith('/index.html')).map(f=>'/'+path.relative('dist',f).replace(/index\.html$/,''));
await fs.writeFile('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(r=>`<url><loc>${xml(absolute(r))}</loc>${sources.get(r)?.updatedAt?`<lastmod>${xml(sources.get(r).updatedAt)}</lastmod>`:''}</url>`).join('')}</urlset>`);
await fs.writeFile('dist/robots.txt',`User-agent: *\n${indexable?'Allow: /':'Disallow: /'}\n\nSitemap: ${origin}/sitemap.xml\n`);
await fs.writeFile('dist/llms.txt',`# Sergei Nozdrenkov\n\n> Personal articles on technology, ocean conservation and life.\n\n## Articles\n${posts.map(p=>`- [${p.fm.title}](${origin}/${p.fm.slug}.md): ${p.fm.description}`).join('\n')}\n\n## Other resources\n- [About](${origin}/about/)\n- [RSS](${origin}/rss.xml)\n- [Sitemap](${origin}/sitemap.xml)\n`);
await fs.writeFile('dist/llms-full.txt',posts.map(p=>p.markdown).join('\n---\n\n'));
await fs.appendFile('dist/_redirects','\n# Preserved Ghost discovery URLs\n/posts/ / 301\n/rss/ /rss.xml 301\n/rss /rss.xml 301\n/sitemap-posts.xml /sitemap.xml 301\n/sitemap-pages.xml /sitemap.xml 301\n/sitemap-tags.xml /sitemap.xml 301\n/sitemap-authors.xml /sitemap.xml 301\n');
const markdownHeaders = entries.map(p => `/${p.fm.slug}.md\n  Content-Type: text/markdown; charset=utf-8\n  Link: <${p.canonical}>; rel="canonical"\n`).join('');
await fs.writeFile('dist/_headers',`/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n${indexable?'':'  X-Robots-Tag: noindex, nofollow\n'}/_astro/*\n  Cache-Control: public, max-age=31536000, immutable\n/images/*\n  Cache-Control: public, max-age=86400, stale-while-revalidate=604800\n/media/*\n  Cache-Control: public, max-age=86400, stale-while-revalidate=604800\n${markdownHeaders}/rss.xml\n  Content-Type: application/rss+xml; charset=utf-8\n/feed.json\n  Content-Type: application/feed+json; charset=utf-8\n`);
console.log(`Finalized ${routes.length} canonical pages, ${posts.length} full-content feed entries and ${entries.length} Markdown documents. Indexing: ${indexable?'production':'preview (blocked)'}.`);
