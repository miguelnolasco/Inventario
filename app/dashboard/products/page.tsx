'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ProductTable } from '@/components/product-table'
import { ProductForm } from '@/components/product-form'
import { StockMovementDialog } from '@/components/stock-movement-dialog'
import { BarcodeScanner } from '@/components/barcode-scanner'
import { toast } from 'sonner'
import { Plus, Search, ScanBarcode, RefreshCw } from 'lucide-react'
import type { Product, Category } from '@/lib/types'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [stockFilter, setStockFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [showProductForm, setShowProductForm] = useState(false)
  const [showScanner, setShowScanner] = useState(false)
  const [showStockDialog, setShowStockDialog] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [scannedBarcode, setScannedBarcode] = useState<string>('')
  
  const supabase = createClient()

  const fetchData = useCallback(async () => {
    setLoading(true)
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const [productsRes, categoriesRes] = await Promise.all([
      supabase.from('products').select('*').eq('user_id', user.id).order('name'),
      supabase.from('categories').select('*').eq('user_id', user.id).order('name'),
    ])

    if (productsRes.data) {
      setProducts(productsRes.data)
    }

    if (categoriesRes.data) {
      setCategories(categoriesRes.data)
    }

    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleBarcodeScan = async (barcode: string) => {
    setShowScanner(false)
    
    const existingProduct = products.find(p => p.barcode === barcode)
    
    if (existingProduct) {
      setSelectedProduct(existingProduct)
      setShowStockDialog(true)
    } else {
      setScannedBarcode(barcode)
      setSelectedProduct(null)
      setShowProductForm(true)
    }
  }

  const handleCreateProduct = async (productData: Partial<Product>) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase.from('products').insert({
      ...productData,
      user_id: user.id,
    })

    if (error) {
      toast.error('Error al crear el producto')
      return
    }

    toast.success('Producto creado correctamente')
    setScannedBarcode('')
    fetchData()
  }

  const handleUpdateProduct = async (productData: Partial<Product>) => {
    if (!selectedProduct) return

    const { error } = await supabase
      .from('products')
      .update(productData)
      .eq('id', selectedProduct.id)

    if (error) {
      toast.error('Error al actualizar el producto')
      return
    }

    toast.success('Producto actualizado correctamente')
    fetchData()
  }

  const handleDeleteProduct = async (product: Product) => {
    if (!confirm(`¿Estás seguro de eliminar "${product.name}"?`)) return

    const { error } = await supabase.from('products').delete().eq('id', product.id)

    if (error) {
      toast.error('Error al eliminar el producto')
      return
    }

    toast.success('Producto eliminado')
    fetchData()
  }

  const handleStockMovement = async (
    type: 'entrada' | 'salida' | 'ajuste',
    quantity: number,
    notes: string
  ) => {
    if (!selectedProduct) return

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    let newStock: number
    switch (type) {
      case 'entrada':
        newStock = selectedProduct.current_stock + quantity
        break
      case 'salida':
        newStock = Math.max(0, selectedProduct.current_stock - quantity)
        break
      case 'ajuste':
        newStock = quantity
        break
    }

    const { error: movementError } = await supabase.from('stock_movements').insert({
      product_id: selectedProduct.id,
      movement_type: type,
      quantity: type === 'ajuste' ? Math.abs(quantity - selectedProduct.current_stock) : quantity,
      previous_stock: selectedProduct.current_stock,
      new_stock: newStock,
      notes,
      user_id: user.id,
    })

    if (movementError) {
      toast.error('Error al registrar el movimiento')
      return
    }

    const { error: updateError } = await supabase
      .from('products')
      .update({ current_stock: newStock })
      .eq('id', selectedProduct.id)

    if (updateError) {
      toast.error('Error al actualizar el stock')
      return
    }

    toast.success('Movimiento registrado correctamente')
    fetchData()
  }

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.toLowerCase().includes(search.toLowerCase())
    
    const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter
    
    let matchesStock = true
    if (stockFilter === 'low') {
      matchesStock = p.current_stock <= p.min_stock
    } else if (stockFilter === 'ok') {
      matchesStock = p.current_stock > p.min_stock
    }
    
    return matchesSearch && matchesCategory && matchesStock
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Productos</h1>
          <p className="text-muted-foreground">Administra todos tus productos</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowScanner(true)} variant="outline" className="gap-2">
            <ScanBarcode className="w-4 h-4" />
            <span className="hidden sm:inline">Escanear</span>
          </Button>
          <Button onClick={() => {
            setSelectedProduct(null)
            setScannedBarcode('')
            setShowProductForm(true)
          }} className="gap-2">
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Nuevo</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre o código..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Categoría" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las categorías</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.name}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={stockFilter} onValueChange={setStockFilter}>
          <SelectTrigger className="w-full sm:w-[150px]">
            <SelectValue placeholder="Stock" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todo el stock</SelectItem>
            <SelectItem value="low">Stock bajo</SelectItem>
            <SelectItem value="ok">Stock OK</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={fetchData} disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      <ProductTable
        products={filteredProducts}
        onEdit={(product) => {
          setSelectedProduct(product)
          setScannedBarcode('')
          setShowProductForm(true)
        }}
        onDelete={handleDeleteProduct}
        onStockMovement={(product) => {
          setSelectedProduct(product)
          setShowStockDialog(true)
        }}
      />

      <ProductForm
        open={showProductForm}
        onOpenChange={setShowProductForm}
        onSubmit={selectedProduct ? handleUpdateProduct : handleCreateProduct}
        product={selectedProduct}
        categories={categories}
        initialBarcode={scannedBarcode}
      />

      {selectedProduct && (
        <StockMovementDialog
          open={showStockDialog}
          onOpenChange={setShowStockDialog}
          product={selectedProduct}
          onSubmit={handleStockMovement}
        />
      )}

      {showScanner && (
        <BarcodeScanner
          onScan={handleBarcodeScan}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  )
}
