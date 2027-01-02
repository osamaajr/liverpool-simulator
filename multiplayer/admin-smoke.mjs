import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';

// Runs only alongside the local multiplayer smoke test, using its two browsers.
// Scope the disposable test credential to loopback even in a custom checkout.
export async function checkDashboard(browser,origin,key){
  assert.equal(origin,'http://127.0.0.1:8791');
  const page=await browser.newPage({viewport:{width:1240,height:800}});
  const errors=[];
  page.setDefaultTimeout(8000);
  page.on('pageerror',error=>errors.push(error.message));
  const capture=async name=>{
    if(process.env.CAPTURE)await page.screenshot({path:'.snaps/admin-'+name+'.png',fullPage:true});
  };
  try{
    const response=await page.goto(origin+'/admin');
    assert.equal(response.headers()['cache-control'],'no-store');
    assert.ok(!/Mina_7|Osama/.test(await response.text()));
    await capture('lock');
    await page.fill('#key',randomBytes(32).toString('base64url'));
    await page.click('#enter');
    await page.locator('#login-error').getByText(/check your owner key/i).waitFor();
    assert.ok(await page.isHidden('#board'));
    await page.fill('#key',key);
    const result=page.waitForResponse(origin+'/admin/history');
    await page.click('#enter');
    const report=await (await result).json();
    assert.equal(report.totals.online,2);
    assert.ok(report.totals.peak>=2);
    assert.ok(report.totals.played>0);
    assert.deepEqual(report.players.filter(p=>p.online).map(p=>p.label).sort(),['Mina_7','Osama']);
    assert.ok(!/profile|Hello <campus>|On my way/.test(JSON.stringify(report)));
    await page.locator('#board').waitFor();
    assert.equal(await page.inputValue('#key'),'');
    assert.equal(await page.locator('#bars .bar').count(),14);
    await capture('desktop');
    await page.setViewportSize({width:375,height:720});
    await capture('phone');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.check('#live');
    await page.fill('#search','mina');
    await page.waitForFunction(()=>document.getElementById('matches').textContent==='1');
    assert.equal(await page.textContent('#rows bdi'),'Mina_7');
    await page.evaluate(()=>{Date.now=()=>Number.MAX_SAFE_INTEGER});
    await page.keyboard.press('Tab');
    assert.equal(await page.textContent('#rows'),'');
    assert.equal(await page.inputValue('#search'),'');
    assert.ok(await page.isHidden('#board'));
    await capture('phone-lock');
    assert.deepEqual(errors,[]);
    console.log('Private dashboard, local sessions, mobile layout, search and lock passed');
  }finally{
    await page.close();
  }
}
