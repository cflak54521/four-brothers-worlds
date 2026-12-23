// © 2026 Isaac Flake. All Rights Reserved.
// raw frames of the 3 grand staffs (loop) and the 3 crown blades, for grandsheet.py
const G = require('./grandstaff.js'), fs = require('fs'), N = +(process.argv[2] || 1); for (let s = 0; s < 3; s++) { const o = []; for (let i = 0; i < N; i++) o.push(Buffer.from(G.frame(s, i / N).d)); fs.writeFileSync(__dirname + '/gear/grand' + s + '.rgba', Buffer.concat(o)); const b = G.blade(s); fs.writeFileSync(__dirname + '/gear/blade' + s + '.rgba', Buffer.from(b.d)); }
