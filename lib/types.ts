export interface Product {
  id: string
  barcode: string
  name: string
  description: string | null
  category: string | null
  unit: string
  min_stock: number
  current_stock: number
  purchase_price: number
  sale_price: number
  expiration_date: string | null
  location: string | null
  image_url: string | null
  user_id: string
  created_at: string
  updated_at: string
}

export interface StockMovement {
  id: string
  product_id: string
  movement_type: 'entrada' | 'salida' | 'ajuste'
  quantity: number
  previous_stock: number
  new_stock: number
  notes: string | null
  user_id: string
  created_at: string
  product?: Product
}

export interface Category {
  id: string
  name: string
  color: string
  user_id: string
  created_at: string
}

export interface DashboardStats {
  totalProducts: number
  lowStockProducts: number
  expiringProducts: number
  totalValue: number
}
