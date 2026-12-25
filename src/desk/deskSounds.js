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

// kursi beroda: dengung roda (terus berbunyi, keras-pelan mengikuti kecepatan)
let roll = null
export function rollSound(speed) {
  if (!roll && speed < 0.3) return // jangan buat audio sebelum kursi pernah bergerak
  const c = ac()
  if (!roll) {
    const n = c.sampleRate * 2
    const buf = c.createBuffer(1, n, c.sampleRate)
    const d = buf.getChannelData(0)
    let last = 0
    for (let i = 0; i < n; i++) {
      last = last * 0.96 + (Math.random() * 2 - 1) * 0.04 // derau "cokelat" yang berat
      d[i] = last * 6
    }
    const src = c.createBufferSource()
    src.buffer = buf
    src.loop = true
    const f = c.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = 380
    const g = c.createGain()
    g.gain.value = 0
    src.connect(f).connect(g).connect(c.destination)
    src.start()
    roll = { g, f }
  }
  const v = Math.min(1, speed / 14)
  roll.g.gain.setTargetAtTime(v * 0.55, c.currentTime, 0.05)
  roll.f.frequency.setTargetAtTime(260 + v * 380, c.currentTime, 0.05)
}

// kursi menabrak sesuatu: "duk"
export function bumpSound(strength = 1) {
  const s = Math.min(1, strength)
  tone('sine', 120, 55, 0.22, 0.35 * s)
  noiseBurst(0.07, 500, 1.2, 0.6 * s)
}
