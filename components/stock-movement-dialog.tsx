'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Loader2, ArrowUpCircle, ArrowDownCircle, RefreshCw } from 'lucide-react'
import type { Product } from '@/lib/types'

interface StockMovementDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Product
  onSubmit: (type: 'entrada' | 'salida' | 'ajuste', quantity: number, notes: string) => Promise<void>
}

export function StockMovementDialog({
  open,
  onOpenChange,
  product,
  onSubmit,
}: StockMovementDialogProps) {
  const [loading, setLoading] = useState(false)
  const [type, setType] = useState<'entrada' | 'salida' | 'ajuste'>('entrada')
  const [quantity, setQuantity] = useState(1)
  const [notes, setNotes] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSubmit(type, quantity, notes)
      onOpenChange(false)
      setQuantity(1)
      setNotes('')
    } finally {
      setLoading(false)
    }
  }

  const getNewStock = () => {
    switch (type) {
      case 'entrada':
        return product.current_stock + quantity
      case 'salida':
        return Math.max(0, product.current_stock - quantity)
      case 'ajuste':
        return quantity
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Movimiento de stock</DialogTitle>
        </DialogHeader>

        <div className="bg-muted rounded-lg p-4 mb-4">
          <p className="font-medium text-balance">{product.name}</p>
          <p className="text-sm text-muted-foreground">
            Stock actual: <span className="font-semibold text-foreground">{product.current_stock} {product.unit}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Tipo de movimiento</Label>
            <Select value={type} onValueChange={(v) => setType(v as typeof type)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="entrada">
                  <div className="flex items-center gap-2">
                    <ArrowUpCircle className="w-4 h-4 text-green-500" />
                    Entrada
                  </div>
                </SelectItem>
                <SelectItem value="salida">
                  <div className="flex items-center gap-2">
                    <ArrowDownCircle className="w-4 h-4 text-red-500" />
                    Salida
                  </div>
                </SelectItem>
                <SelectItem value="ajuste">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-blue-500" />
                    Ajuste (establecer cantidad)
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">
              {type === 'ajuste' ? 'Nuevo stock' : 'Cantidad'}
            </Label>
            <Input
              id="quantity"
              type="number"
              min={type === 'ajuste' ? 0 : 1}
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
              required
            />
          </div>

          <div className="bg-accent rounded-lg p-3 flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Stock resultante:</span>
            <span className="font-bold text-lg">{getNewStock()} {product.unit}</span>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notas (opcional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Razón del movimiento..."
              rows={2}
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                'Confirmar'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
