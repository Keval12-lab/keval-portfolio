import {test,expect} from '@playwright/test';
for(const width of [320,390,768,1024,1440])test('responsive '+width,async({page})=>{
 await page.setViewportSize({width,height:900});
 const issues:string[]=[];page.on('pageerror',e=>issues.push(e.message));await page.goto('/');await page.locator('h1').waitFor();await page.evaluate(()=>document.fonts.ready);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const name=await page.locator('.name-mask').evaluateAll(els=>els.map(e=>e.scrollWidth<=e.clientWidth+1));expect(name.every(Boolean)).toBe(true);
 expect(await page.locator('h1').innerText()).toMatch(/rathod/i);
 await page.getByRole('button',{name:'Storage',exact:true}).click();await expect(page.locator('.rack-info h3')).toHaveText('Shared storage & backup');
 await page.getByRole('button',{name:'Server / AD',exact:false}).click();await expect(page.locator('.top-detail h3')).toHaveText('Compute & identity');
 await page.getByRole('button',{name:'Shared folder access denied'}).click();await expect(page.locator('.case-content h3')).toHaveText('Shared folder access denied');
 await page.locator('.badge-grid').scrollIntoViewIfNeeded();await page.waitForTimeout(200);expect(await page.locator('.badge-card').count()).toBe(4);
 for(const im of await page.locator('img').all()){await im.scrollIntoViewIfNeeded();await expect.poll(()=>im.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true)}
 expect(issues).toEqual([]);
 if(width<=900){await page.getByRole('button',{name:'Open menu'}).click();await expect(page.getByRole('button',{name:'Close menu'})).toHaveAttribute('aria-expanded','true');await page.locator('#main-nav').getByText('Experience',{exact:true}).click();await expect(page.getByRole('button',{name:'Open menu'})).toHaveAttribute('aria-expanded','false')}
 await page.goto('/development.html');await expect(page.locator('h1')).toContainText('Applications built');expect(await page.locator('.project-card').count()).toBe(4);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const r=await page.request.get('/Keval-Rathod-Resume.pdf');expect(r.ok()).toBeTruthy();expect((await r.body()).subarray(0,4).toString()).toBe('%PDF');
});
test('on-demand three.js model and runtime',async({page})=>{await page.setViewportSize({width:1440,height:900});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));const fetched:string[]=[];page.on('request',r=>fetched.push(r.url()));await page.goto('/');await expect(page.locator('.rack-stage img')).toBeVisible();expect(fetched.some(t=>t.includes('rack-model.bin.gz'))).toBe(false);await page.getByRole('button',{name:'Inspect in 3D'}).click();await expect(page.locator('.live-canvas canvas')).toBeVisible({timeout:20000});await expect(page.locator('.viewer-status')).toHaveCount(0,{timeout:20000});expect(fetched.some(t=>t.includes('rack-model.bin.gz'))).toBe(true);await page.locator('.live-canvas canvas').press('ArrowRight');await expect(page.getByRole('button',{name:'Exit 3D'})).toBeVisible();await page.getByRole('button',{name:'Exit 3D'}).click();await expect(page.locator('.rack-image')).toBeVisible();expect(errors).toEqual([])});

test('motion-enabled interaction and live Mandir link',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await page.locator('.rack-stage').hover();await page.locator('.hero-copy').hover();
 await page.locator('#projects').scrollIntoViewIfNeeded();
 await expect(page.getByRole('link',{name:'Live temple website'})).toHaveAttribute('href','https://omkarbhathijimandir.in/');
 await page.waitForTimeout(700);expect(errors).toEqual([]);
});

test('mobile tap feedback and scroll progress',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
 try{
  const page=await context.newPage();const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:4174/');
  await page.getByRole('button',{name:'Explore Storage'}).tap();
  await expect(page.getByRole('heading',{name:'Shared storage & backup'})).toBeVisible();
  await expect(page.locator('.tap-pulse')).toHaveCount(1);
  await expect(page.locator('.tap-pulse')).toHaveCount(0,{timeout:2000});
  await page.locator('#projects').scrollIntoViewIfNeeded();await expect.poll(async()=>page.locator('.reading-progress').evaluate(e=>new DOMMatrix(getComputedStyle(e).transform).a)).toBeGreaterThan(0);
  expect(errors).toEqual([]);
 }finally{await context.close()}
});

test('desktop cursor follows pointer and background tap is visible',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.setViewportSize({width:1440,height:900});await page.goto('/');
 await page.locator('h1').waitFor();await expect.poll(async()=>{await page.mouse.move(209,179);await page.mouse.move(210,180);return page.locator('.cursor-light').getAttribute('data-visible')}).toBe('true');
 await expect.poll(()=>page.locator('.cursor-light').evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).e)).toBe(210);
 await page.mouse.move(400,220);await expect.poll(()=>page.locator('.cursor-light').evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).e)).toBe(400);
 await page.locator('.hero-name').click();await expect(page.locator('.tap-pulse')).toHaveCount(1);await expect(page.locator('.tap-pulse')).toHaveCount(0,{timeout:2000});
});
