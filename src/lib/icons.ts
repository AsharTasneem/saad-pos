import {
  ArrowRight, Banknote, BadgeCheck, BookOpen, Building2, Calculator, ChartLine, Check, Clock, Code, CreditCard, Fuel, Globe, Headset,
  Landmark, Layers, Lock, Mail, MapPin, Package, Phone, Plug, Printer, QrCode, Receipt, Rocket, ScanLine, Scissors, Server, Settings,
  Shield, ShoppingBag, Smartphone, Sparkles, Store, TrendingUp, Users, Utensils, Wallet, Wifi, Zap,
  type LucideIcon,
} from 'lucide-react'

export const iconMap = {
  'arrow-right': ArrowRight, banknote: Banknote, 'badge-check': BadgeCheck, 'book-open': BookOpen, building: Building2,
  calculator: Calculator, chart: ChartLine, check: Check, clock: Clock, code: Code, card: CreditCard, fuel: Fuel, globe: Globe,
  headset: Headset, landmark: Landmark, layers: Layers, lock: Lock, mail: Mail, 'map-pin': MapPin, package: Package, phone: Phone,
  plug: Plug, printer: Printer, qr: QrCode, receipt: Receipt, rocket: Rocket, scan: ScanLine, scissors: Scissors, server: Server,
  settings: Settings, shield: Shield, 'shopping-bag': ShoppingBag, smartphone: Smartphone, sparkles: Sparkles, store: Store,
  trending: TrendingUp, users: Users, utensils: Utensils, wallet: Wallet, wifi: Wifi, zap: Zap,
} satisfies Record<string, LucideIcon>

export type IconName = keyof typeof iconMap
export const iconNames = Object.keys(iconMap) as IconName[]
