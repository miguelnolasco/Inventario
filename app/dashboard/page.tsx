'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { StatsCards } from '@/components/stats-cards'
import { ProductTable } from '@/components/product-table'
import { ProductForm } from '@/components/product-form'
import { StockMovementDialog } from '@/components/stock-movement-dialog'
import { BarcodeScanner } from '@/components/barcode-scanner'
import { toast } from 'sonner'
import { Plus, Search, ScanBarcode, RefreshCw } from 'lucide-react'
import type { Product, Category, DashboardStats } from '@/lib/types'

export default function DashboardPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    lowStockProducts: 0,
    expiringProducts: 0,
    totalValue: 0,
  })
  const [search, setSearch] = useState('')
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
      
      const today = new Date()
      const thirtyDaysLater = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
      
      setStats({
        totalProducts: productsRes.data.length,
        lowStockProducts: productsRes.data.filter(p => p.current_stock <= p.min_stock).length,
        expiringProducts: productsRes.data.filter(p => {
          if (!p.expiration_date) return false
          const expDate = new Date(p.expiration_date)
          return expDate <= thirtyDaysLater && expDate >= today
        }).length,
        totalValue: productsRes.data.reduce((sum, p) => sum + (p.current_stock * p.sale_price), 0),
      })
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

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.barcode.toLowerCase().includes(search.toLowerCase()) ||
    (p.category && p.category.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-balance">Dashboard</h1>
          <p className="text-muted-foreground">Gestiona tu inventario</p>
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
            <span className="hidden sm:inline">Nuevo producto</span>
          </Button>
        </div>
      </div>

      <StatsCards stats={stats} />

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre, código o categoría..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" onClick={fetchData} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Actualizar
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
