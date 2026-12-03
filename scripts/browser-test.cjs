const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1100,height:900}});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve("demo/editor-test.html")).href);
  const result=await page.locator("#result").textContent();
  if(!result.startsWith("PASS")||errors.length)throw Error(result+" "+errors.join("; "));
  const p=await browser.newPage({viewport:{width:480,height:480}});
  await p.clock.install({time:new Date("2026-12-06T12:00:00Z")});
  await p.goto(pathToFileURL(path.resolve("demo/index.html")).href);
  await p.locator("#layout").selectOption("compact");
  await p.locator("#screen").selectOption("480");
  const card=p.locator("whipp-meal-card");
  const tiles=card.locator(".meal:visible");
  if(await tiles.count()!==2)throw Error("Expected two compact meals");
  if(!(await tiles.nth(1).textContent()).includes("TOMORROW"))throw Error("Sunday carryover missing");
  await tiles.nth(1).click();
  if(!await card.locator(".detail.takeover").isVisible())throw Error("Recipe takeover missing");
  if(await card.locator(".planner").isVisible())throw Error("Planner should be hidden on compact recipe view");
  await card.locator('[data-action="close"]').click();
  if(await tiles.count()!==2)throw Error("Back did not restore compact meals");
  await p.locator("#layout").selectOption("weekly");
  if(await card.locator(".meal:visible").count()!==7)throw Error("Weekly count incorrect");
  console.log("PASS: editor and compact Sunday carryover");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
