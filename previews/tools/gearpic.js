// © 2026 Isaac Flake. All Rights Reserved.
// saves every new staff and crown as raw pixels for gearsheet.py
const G = require('./gearlook.js'), fs = require('fs'); (process.argv[2] ? process.argv[2].split(',') : ['staff1', 'staff2', 'staff3', 'staff4', 'crown1', 'crown2', 'crown3', 'crown4']).forEach((n) => { const p = G.draw(n); fs.writeFileSync(__dirname + '/gear/' + n + '.rgba', Buffer.from(p.d)); fs.writeFileSync(__dirname + '/gear/' + n + '.txt', p.w + ' ' + p.h); });
