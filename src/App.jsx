import { useState } from 'react'
import MinecraftWorld from './minecraft/MinecraftWorld'
import Desk from './desk/Desk'

// meja → (laptop dibuka) → dunia voxel → (tutup laptop) → meja lagi dengan ucapan terima kasih
export default function App() {
  const [stage, setStage] = useState('desk') // desk · leaving · world · back
  const [deskKey, setDeskKey] = useState(0)
  const [returning, setReturning] = useState(false)
  const enter = () => {
    setStage('leaving')
    setTimeout(() => setStage('world'), 600)
  }
  const exit = () => {
    setReturning(true)
    setDeskKey((k) => k + 1)
    setStage('back')
  }
  const showWorld = stage === 'leaving' || stage === 'world' || stage === 'back'
  const showDesk = stage !== 'world'
  return (
    <>
      {showWorld && stage !== 'back' && <MinecraftWorld onExit={exit} />}
      {showDesk && <Desk key={deskKey} onEnter={enter} leaving={stage === 'leaving'} returning={returning} />}
    </>
  )
}
