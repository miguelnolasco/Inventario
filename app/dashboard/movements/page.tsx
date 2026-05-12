'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RefreshCw, ArrowUpCircle, ArrowDownCircle, RefreshCw as AdjustIcon } from 'lucide-react'
import type { StockMovement, Product } from '@/lib/types'

export default function MovementsPage() {
  const [movements, setMovements] = useState<(StockMovement & { product: Product | null })[]>([])
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  
  const supabase = createClient()

  const fetchData = useCallback(async () => {
    setLoading(true)
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('stock_movements')
      .select('*, product:products(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(100)

    if (data) {
      setMovements(data)
    }

    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const getMovementIcon = (type: string) => {
    switch (type) {
      case 'entrada':
        return <ArrowUpCircle className="w-4 h-4 text-green-500" />
      case 'salida':
        return <ArrowDownCircle className="w-4 h-4 text-red-500" />
      case 'ajuste':
        return <AdjustIcon className="w-4 h-4 text-blue-500" />
      default:
        return null
    }
  }

  const getMovementBadge = (type: string) => {
    switch (type) {
      case 'entrada':
        return <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20">Entrada</Badge>
      case 'salida':
        return <Badge className="bg-red-500/10 text-red-600 hover:bg-red-500/20">Salida</Badge>
      case 'ajuste':
        return <Badge className="bg-blue-500/10 text-blue-600 hover:bg-blue-500/20">Ajuste</Badge>
      default:
        return null
    }
  }

  const filteredMovements = movements.filter(m => 
    typeFilter === 'all' || m.movement_type === typeFilter
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Movimientos</h1>
          <p className="text-muted-foreground">Historial de entradas y salidas de stock</p>
        </div>
      </div>

      <div className="flex gap-4">
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            <SelectItem value="entrada">Entradas</SelectItem>
            <SelectItem value="salida">Salidas</SelectItem>
            <SelectItem value="ajuste">Ajustes</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={fetchData} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Actualizar
        </Button>
      </div>

      {filteredMovements.length === 0 ? (
        <div className="text-center py-12 bg-card rounded-lg border">
          <p className="text-muted-foreground">No hay movimientos registrados</p>
        </div>
      ) : (
        <div className="rounded-lg border bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Producto</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="text-center">Cantidad</TableHead>
                <TableHead className="text-center hidden sm:table-cell">Stock anterior</TableHead>
                <TableHead className="text-center hidden sm:table-cell">Stock nuevo</TableHead>
                <TableHead className="hidden md:table-cell">Notas</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMovements.map((movement) => (
                <TableRow key={movement.id}>
                  <TableCell className="text-sm">
                    {new Date(movement.created_at).toLocaleDateString('es-MX', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">{movement.product?.name || 'Producto eliminado'}</span>
                      <span className="text-xs text-muted-foreground">{movement.product?.barcode}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getMovementBadge(movement.movement_type)}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      {getMovementIcon(movement.movement_type)}
                      <span className="font-semibold">{movement.quantity}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center hidden sm:table-cell text-muted-foreground">
                    {movement.previous_stock}
                  </TableCell>
                  <TableCell className="text-center hidden sm:table-cell font-medium">
                    {movement.new_stock}
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-sm text-muted-foreground max-w-[200px] truncate">
                    {movement.notes || '-'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
