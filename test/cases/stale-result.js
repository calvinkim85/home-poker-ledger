// needs: site

/* Editing an amount after pressing Calculate left the old settlement on screen: the
   chaos run caught "settlement shows $0.00 moving but current nets need $20.00" after
   a cash-out was typed. A stale list of payments is the one thing this page must never
   show, so an accepted edit to a name or amount now hides it until Calculate is pressed
   again (recalculating live is out: calculate() scrolls to the result, which would
   yank the page while typing). Found by the 2026-11-06 chaos run. */

function handlers(src, varName){
  var re = new RegExp(varName + '\\.addEventListener\\("input", function\\(\\)\\{([\\s\\S]*?)\\}\\);', "g");
  var out = [], m;
  while((m = re.exec(src))) out.push(m[1]);
  return out;
}
[["English", html, ["name", "cash", "owed", "inp"]], ["Korean", koTemplate, ["name", "cash", "owed", "inp"]]].forEach(function(t){
  t[2].forEach(function(v){
    var hs = handlers(t[1], v);
    eq(t[0] + ": " + v + " input handler found", hs.length > 0, true);
    eq(t[0] + ": " + v + " edit hides a stale settlement", hs.length > 0 && hs.every(function(h){ return /hideResult\(\)/.test(h); }), true);
  });
});

[["English", html], ["Korean", koTemplate]].forEach(function(pair){
  var lang = pair[0], src = pair[1];
  ["push", "splice"].forEach(function(op){
    var edit = src.split("p.buyIns." + op + "(")[1].split("render();")[0];
    eq(lang + ": " + op + " invalidates settlement", edit.indexOf("hideResult()") >= 0, true);
  });
  ["cash", "inp", "owed"].forEach(function(field){
    var body = handlers(src, field)[0];
    eq(lang + ": even rejected " + field + " edits hide payments",
       body.split(/if\s*\(/)[0].indexOf("hideResult()") >= 0, true);
  });
  eq(lang + ": calculate refuses invalid player amounts before computing payments",
     /if\(!validAmounts\(\)\) return;/.test(
       src.split("function calculate(){")[1].split("var potIn")[0]), true);
});

[["English", html], ["Korean", koTemplate]].forEach(function(pair){
  var lock = pair[1].split('done.addEventListener("click", function(){')[1].split("p.done = !p.done")[0];
  eq(pair[0] + ": never lock a previous amount over an invalid edit",
     /if\(!validAmounts\(\)\) return;/.test(lock), true);
});
