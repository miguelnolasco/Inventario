'use client'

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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Edit, Trash2, ArrowUpDown, AlertTriangle, Calendar } from 'lucide-react'
import type { Product } from '@/lib/types'

interface ProductTableProps {
  products: Product[]
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
  onStockMovement: (product: Product) => void
}

export function ProductTable({ products, onEdit, onDelete, onStockMovement }: ProductTableProps) {
  const isLowStock = (product: Product) => product.current_stock <= product.min_stock
  
  const isExpiringSoon = (product: Product) => {
    if (!product.expiration_date) return false
    const expirationDate = new Date(product.expiration_date)
    const today = new Date()
    const diffDays = Math.ceil((expirationDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return diffDays <= 30 && diffDays >= 0
  }

  const isExpired = (product: Product) => {
    if (!product.expiration_date) return false
    return new Date(product.expiration_date) < new Date()
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12 bg-card rounded-lg border">
        <p className="text-muted-foreground">No hay productos registrados</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Producto</TableHead>
            <TableHead className="hidden md:table-cell">Categoría</TableHead>
            <TableHead className="text-center">Stock</TableHead>
            <TableHead className="hidden sm:table-cell text-right">Precio</TableHead>
            <TableHead className="hidden lg:table-cell">Caducidad</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell>
                <div className="flex flex-col">
                  <span className="font-medium">{product.name}</span>
                  <span className="text-xs text-muted-foreground">{product.barcode}</span>
                </div>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                {product.category ? (
                  <Badge variant="secondary">{product.category}</Badge>
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </TableCell>
              <TableCell className="text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onStockMovement(product)}
                  className="gap-1"
                >
                  <span className={`font-semibold ${isLowStock(product) ? 'text-amber-500' : ''}`}>
                    {product.current_stock}
                  </span>
                  <span className="text-muted-foreground text-xs">{product.unit}</span>
                  {isLowStock(product) && <AlertTriangle className="w-3 h-3 text-amber-500" />}
                  <ArrowUpDown className="w-3 h-3 text-muted-foreground" />
                </Button>
              </TableCell>
              <TableCell className="hidden sm:table-cell text-right">
                ${product.sale_price.toFixed(2)}
              </TableCell>
              <TableCell className="hidden lg:table-cell">
                {product.expiration_date ? (
                  <div className="flex items-center gap-1">
                    {isExpired(product) ? (
                      <Badge variant="destructive" className="gap-1">
                        <Calendar className="w-3 h-3" />
                        Vencido
                      </Badge>
                    ) : isExpiringSoon(product) ? (
                      <Badge variant="outline" className="gap-1 border-amber-500 text-amber-500">
                        <Calendar className="w-3 h-3" />
                        {new Date(product.expiration_date).toLocaleDateString('es-MX')}
                      </Badge>
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        {new Date(product.expiration_date).toLocaleDateString('es-MX')}
                      </span>
                    )}
                  </div>
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(product)}>
                      <Edit className="w-4 h-4 mr-2" />
                      Editar
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => onDelete(product)}
                      className="text-destructive"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Eliminar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
