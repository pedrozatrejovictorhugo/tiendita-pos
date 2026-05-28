'use client'

import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'

export default function BarcodeScanner({ onScan, onClose }: any) {
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const [error, setError] = useState('')
  const [scanning, setScanning] = useState(false)
  const containerId = 'reader'

  useEffect(() => {
    let mounted = true

    async function startScanner() {
      try {
        const devices = await Html5Qrcode.getCameras()
        if (!mounted) return

        if (!devices || devices.length === 0) {
          setError('No se detecto camara. Revisa los permisos.')
          return
        }

        const rearCamera = devices.find((d: any) =>
          d.label.toLowerCase().includes('back') ||
          d.label.toLowerCase().includes('trasera') ||
          d.label.toLowerCase().includes('environment')
        )
        const cameraId = rearCamera?.id || devices[devices.length - 1].id

        const scanner = new Html5Qrcode(containerId)
        scannerRef.current = scanner
        setScanning(true)

        await scanner.start(
          cameraId,
          {
            fps: 10,
            qrbox: { width: 250, height: 150 },
            aspectRatio: 1.777,
          },
          (decodedText: string) => {
            scanner.stop().then(() => {
              onScan(decodedText.trim())
            }).catch(() => onScan(decodedText.trim()))
          },
          () => {}
        )
      } catch (err: any) {
        if (!mounted) return
        setError(err?.message || 'Error al iniciar la camara.')
      }
    }

    startScanner()

    return () => {
      mounted = false
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {})
      }
    }
  }, [onScan, onClose])

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 bg-black/50">
        <p className="text-white font-bold text-sm">Enfoca el codigo de barras</p>
        <button
          onClick={() => {
            if (scannerRef.current) scannerRef.current.stop().catch(() => {})
            onClose()
          }}
          className="text-white font-bold text-lg bg-white/20 rounded-full w-9 h-9 flex items-center justify-center active:bg-white/30"
        >
          X
        </button>
      </div>

      <div className="flex-1 relative flex items-center justify-center p-4">
        <div id={containerId} className="w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl" />

        <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-4">
          <div className="w-full max-w-sm aspect-video relative">
            <div className="absolute top-0 left-0 w-8 h-8 border-l-4 border-t-4 border-brand-400 rounded-tl-xl" />
            <div className="absolute top-0 right-0 w-8 h-8 border-r-4 border-t-4 border-brand-400 rounded-tr-xl" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-l-4 border-b-4 border-brand-400 rounded-bl-xl" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-r-4 border-b-4 border-brand-400 rounded-br-xl" />
          </div>
        </div>
      </div>

      {scanning && (
        <div className="px-4 py-3 bg-black/50 text-center">
          <p className="text-white/70 text-xs">Centra el codigo dentro del marco</p>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center p-6 text-center">
          <p className="text-red-400 font-bold mb-2">{error}</p>
          <p className="text-white/70 text-sm mb-4">
            Asegurate de permitir el acceso a la camara desde el navegador.
          </p>
          <button
            onClick={onClose}
            className="bg-white text-gray-900 font-bold px-6 py-3 rounded-xl active:scale-95 transition-transform"
          >
            Cerrar
          </button>
        </div>
      )}
    </div>
  )
}