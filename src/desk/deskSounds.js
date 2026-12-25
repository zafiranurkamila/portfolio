// Suara benda di meja, dibangkitkan dengan Web Audio (tanpa file).
let ctx = null
const ac = () => {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function noiseBurst(dur, freq, q, vol) {
  const c = ac()
  const n = Math.floor(c.sampleRate * dur)
  const buf = c.createBuffer(1, n, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3)
  const src = c.createBufferSource()
  src.buffer = buf
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = freq
  f.Q.value = q
  const g = c.createGain()
  g.gain.value = vol
  src.connect(f).connect(g).connect(c.destination)
  src.start()
}

function tone(type, f0, f1, dur, vol) {
  const c = ac()
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  const t = c.currentTime
  o.frequency.setValueAtTime(f0, t)
  o.frequency.exponentialRampToValueAtTime(f1, t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(c.destination)
  o.start(t)
  o.stop(t + dur + 0.05)
}

// bebek karet: "squeak" naik-turun
export function duckSound() {
  tone('square', 900, 1500, 0.09, 0.08)
  setTimeout(() => tone('square', 1400, 700, 0.16, 0.07), 90)
}

// keyboard mekanik: klak
export function keySound() {
  noiseBurst(0.05, 2600 + Math.random() * 900, 2.5, 0.9)
  setTimeout(() => noiseBurst(0.03, 1200, 3, 0.5), 35)
}

// mouse: klik kecil
export function mouseSound() {
  noiseBurst(0.025, 4200, 4, 0.8)
  setTimeout(() => noiseBurst(0.02, 3000, 4, 0.5), 60)
}

// tutup laptop menutup
export function lidSound() {
  tone('sine', 140, 70, 0.18, 0.25)
  noiseBurst(0.06, 900, 1.5, 0.4)
}
