// © 2026 Isaac Flake. All Rights Reserved.
// saves the six legendaries' real pictures from the game, for the altar room's statues
(async () => { const G = await require('./arena.js')({ width: 1920, height: 1080 }); const o = await G.p.evaluate(() => { const r = {}; Object.keys(RW.v4legend.SIX).forEach((id) => { r[id] = RW.v4legend.picOf(id).toDataURL(); }); return r; }); require('fs').writeFileSync(__dirname + '/sixpics.json', JSON.stringify(o)); console.log(Object.keys(o)); await G.close(); })();
