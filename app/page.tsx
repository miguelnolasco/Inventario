import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Package, ScanBarcode, BarChart3, Smartphone } from 'lucide-react'

export default async function HomePage() {
  const supabase = await createClient()
  
  if (supabase) {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      redirect('/dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Package className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">StockPro</span>
          </div>
          <div className="flex gap-2">
            <Link href="/auth/login">
              <Button variant="ghost">Iniciar sesión</Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button>Registrarse</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="container mx-auto px-4 py-16 lg:py-24">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h1 className="text-4xl lg:text-5xl font-bold text-balance">
            Gestiona tu inventario de forma simple y eficiente
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
            StockPro te permite controlar tu stock con escaneo de código de barras, 
            seguimiento de fechas de caducidad y alertas de stock bajo. 
            Funciona en web y dispositivos móviles.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/auth/sign-up">
              <Button size="lg" className="w-full sm:w-auto">
                Comenzar gratis
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Ya tengo cuenta
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-20 lg:mt-32">
          <div className="text-center space-y-3">
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto">
              <ScanBarcode className="w-7 h-7 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">Escaneo de código de barras</h3>
            <p className="text-muted-foreground text-sm">
              Agrega productos rápidamente escaneando códigos de barras con la cámara de tu dispositivo.
            </p>
          </div>

          <div className="text-center space-y-3">
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto">
              <BarChart3 className="w-7 h-7 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">Control de stock</h3>
            <p className="text-muted-foreground text-sm">
              Registra entradas, salidas y ajustes. Recibe alertas cuando el stock esté bajo.
            </p>
          </div>

          <div className="text-center space-y-3">
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto">
              <Smartphone className="w-7 h-7 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">Web y móvil</h3>
            <p className="text-muted-foreground text-sm">
              Accede desde cualquier dispositivo. Diseñado para funcionar perfectamente en smartphones.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t mt-auto">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} StockPro. Todos los derechos reservados.
        </div>
      </footer>
    </div>
  )
}
