// Run with Playwright installed and a local build served at BASE_URL.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE_URL || 'http://localhost:3000';
const cases={
  '/':['.dp-faq .a','.dp-lead','.da-sec > .wrap > .da-head p'],
  '/companies':['.panel-head b','.dark > h2','.req li','.num','.demo h3','#svc'],
  '/courses/ai-for-teachers':['.site-nav a','.dc-card a','.dc-compare caption'],
  '/works':['.status-legend p','.dp-minilist a'],
  '/industries/ecommerce':['.da-choice b']
};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844}});
    await page.route('**/*',r=>r.request().method()==='GET' && new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
    await page.addInitScript(()=>localStorage.setItem('nawaf_theme','dark'));
    for(const [path,selectors] of Object.entries(cases)){
      await page.goto(base+path);
      await page.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
      if(path.includes('teachers'))await page.click('#navToggle');
      await page.evaluate(()=>document.fonts.ready);
      assert.equal(await page.getAttribute('html','data-theme'),'dark');
      for(const selector of selectors){
        const ratios=await page.locator(selector+':visible').evaluateAll(nodes=>{
          const values=s=>s.match(/[\d.]+/g).map(Number);
          const luminance=rgb=>rgb.slice(0,3).reduce((sum,v,i)=>{
            const x=v/255;
            return sum+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
          },0);
          return nodes.map(node=>{
            let surface=node;
            while(surface && getComputedStyle(surface).backgroundColor==='rgba(0, 0, 0, 0)')surface=surface.parentElement;
            const fg=luminance(values(getComputedStyle(node).color));
            const bg=luminance(values(getComputedStyle(surface).backgroundColor));
            return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05);
          });
        });
        console.log(path,selector,ratios);
        assert.ok(ratios.length && Math.min(...ratios)>=4.5,path+' '+selector);
      }
    }
  } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
