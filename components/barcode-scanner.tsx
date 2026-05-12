'use client'

import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode, Html5QrcodeScannerState } from 'html5-qrcode'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Camera, X, Keyboard, ScanBarcode } from 'lucide-react'

interface BarcodeScannerProps {
  onScan: (barcode: string) => void
  onClose: () => void
}

export function BarcodeScanner({ onScan, onClose }: BarcodeScannerProps) {
  const [scanning, setScanning] = useState(false)
  const [manualMode, setManualMode] = useState(false)
  const [manualBarcode, setManualBarcode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const scannerContainerId = 'barcode-scanner-container'

  useEffect(() => {
    return () => {
      stopScanner()
    }
  }, [])

  const startScanner = async () => {
    setError(null)
    setScanning(true)

    try {
      const html5QrCode = new Html5Qrcode(scannerContainerId)
      scannerRef.current = html5QrCode

      await html5QrCode.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 150 },
          aspectRatio: 1.777778,
        },
        (decodedText) => {
          onScan(decodedText)
          stopScanner()
        },
        () => {}
      )
    } catch (err) {
      console.error('Error starting scanner:', err)
      setError('No se pudo acceder a la cámara. Por favor, permite el acceso o ingresa el código manualmente.')
      setScanning(false)
      setManualMode(true)
    }
  }

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        const state = scannerRef.current.getState()
        if (state === Html5QrcodeScannerState.SCANNING) {
          await scannerRef.current.stop()
        }
      } catch (err) {
        console.error('Error stopping scanner:', err)
      }
      scannerRef.current = null
    }
    setScanning(false)
  }

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (manualBarcode.trim()) {
      onScan(manualBarcode.trim())
    }
  }

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-2xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <ScanBarcode className="w-5 h-5" />
            Escanear código
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-4 space-y-4">
          {!manualMode ? (
            <>
              <div
                id={scannerContainerId}
                className="w-full aspect-video bg-muted rounded-lg overflow-hidden"
              />

              {error && (
                <p className="text-sm text-destructive text-center">{error}</p>
              )}

              <div className="flex gap-2">
                {!scanning ? (
                  <Button onClick={startScanner} className="flex-1">
                    <Camera className="w-4 h-4 mr-2" />
                    Iniciar cámara
                  </Button>
                ) : (
                  <Button onClick={stopScanner} variant="outline" className="flex-1">
                    Detener cámara
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => {
                    stopScanner()
                    setManualMode(true)
                  }}
                >
                  <Keyboard className="w-4 h-4" />
                </Button>
              </div>
            </>
          ) : (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="manual-barcode">Código de barras</Label>
                <Input
                  id="manual-barcode"
                  type="text"
                  placeholder="Ingresa el código manualmente"
                  value={manualBarcode}
                  onChange={(e) => setManualBarcode(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setManualMode(false)}
                  className="flex-1"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Usar cámara
                </Button>
                <Button type="submit" className="flex-1" disabled={!manualBarcode.trim()}>
                  Buscar
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
