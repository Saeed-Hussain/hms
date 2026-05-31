'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import {
  LayoutDashboard,
  Calendar,
  DoorOpen,
  Building2,
  Users,
  Menu,
  CalendarCheck,
  Settings,
  FileText,
  TrendingUp,
  Briefcase,
  FileImage,
  Receipt,
  Archive,
  ChevronDown,
  ChevronRight,
  Hotel,
  BedDouble,
  Warehouse,
  DollarSign,
  ShoppingCart,
  Ticket,
  Layers,
  Sparkles,
  ClipboardList,
  BarChart3,
  UserSquare2,
  PieChart,
  CreditCard,
  FileBarChart,
  UsersRound,
  Boxes,
  Star,
  MapPin,
  Globe,
  Languages,
  Coins,
  MessageSquare,
  Image,
  Mail,
  Grid3x3,
  ClipboardX,
  LogOut
} from 'lucide-react'

export default function Sidebar({ isOpen, setIsOpen, activeItem, setActiveItem }) {
  const pathname = usePathname()
  const router = useRouter()
  const [expandedMenus, setExpandedMenus] = useState({})

  // Initialize with cached data immediately to prevent flash
  const [hotelInfo, setHotelInfo] = useState(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('hotel_settings')
      if (cached) {
        try {
          const parsed = JSON.parse(cached)
          return { name: parsed.name || 'Hotel Manager', logo: parsed.logo || null }
        } catch {
          return { name: 'Hotel Manager', logo: null }
        }
      }
    }
    return { name: 'Hotel Manager', logo: null }
  })
  const [userId, setUserId] = useState(null)

  // Get user ID and fetch hotel settings
  useEffect(() => {
    const userStr = localStorage.getItem('hotel_user')
    if (userStr) {
      const userData = JSON.parse(userStr)
      setUserId(userData.id)
    }
  }, [])

  useEffect(() => {
    if (userId) {
      fetchHotelSettings()
    }
  }, [userId])

  const fetchHotelSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('name, logo')
        .eq('user_id', userId)
        .single()

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching hotel settings:', error)
        return
      }

      if (data) {
        const newHotelInfo = {
          name: data.name || 'Hotel Manager',
          logo: data.logo
        }
        setHotelInfo(newHotelInfo)
        // Cache the settings for instant load on refresh
        localStorage.setItem('hotel_settings', JSON.stringify(newHotelInfo))
      }
    } catch (error) {
      console.error('Error fetching hotel settings:', error)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('hotel_user')
    router.push('/login')
  }

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      path: '/dashboard'
    },
    {
      id: 'bookings',
      label: 'Bookings',
      icon: Calendar,
      path: '/bookings'
    },
    {
      id: 'booked-rooms',
      label: 'Booked Rooms',
      icon: DoorOpen,
      path: '/booked-rooms'
    },
    {
      id: 'booked-halls',
      label: 'Booked Halls',
      icon: Building2,
      path: '/booked-halls'
    },
    {
      id: 'guests',
      label: 'Guests',
      icon: Users,
      path: '/guests'
    },
    {
      id: 'menu',
      label: 'Menu',
      icon: Menu,
      path: '/menu'
    },
    {
      id: 'availability-calendar',
      label: 'Availability Calendar',
      icon: CalendarCheck,
      path: '/availability-calendar'
    },
    {
      id: 'hotel-config',
      label: 'Hotel Configuration',
      icon: Hotel,
      isExpandable: true,
      subItems: [
        { id: 'room-types', label: 'Room Types', icon: BedDouble, path: '/hotel-config/room-types' },
        { id: 'rooms', label: 'Rooms', icon: DoorOpen, path: '/hotel-config/rooms' },
        { id: 'hall-types', label: 'Hall Types', icon: Warehouse, path: '/hotel-config/hall-types' },
        { id: 'halls', label: 'Halls', icon: Building2, path: '/hotel-config/halls' },
        { id: 'price-manager', label: 'Price Manager', icon: DollarSign, path: '/hotel-config/price-manager' },
        { id: 'paid-services', label: 'Paid Services', icon: ShoppingCart, path: '/hotel-config/paid-services' },
        { id: 'coupon-management', label: 'Coupon Management', icon: Ticket, path: '/hotel-config/coupon-management' },
        { id: 'floors', label: 'Floors', icon: Layers, path: '/hotel-config/floors' },
        { id: 'amenities', label: 'Amenities', icon: Sparkles, path: '/hotel-config/amenities' },
        { id: 'housekeeping-status', label: 'Housekeeping Status', icon: ClipboardList, path: '/hotel-config/housekeeping-status' }
      ]
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: BarChart3,
      isExpandable: true,
      subItems: [
        { id: 'occupancy-report', label: 'Occupancy Report', icon: PieChart, path: '/reports/occupancy' },
        { id: 'guest-report', label: 'Guest Report', icon: UserSquare2, path: '/reports/guest' },
        { id: 'financial-report', label: 'Financial Report', icon: CreditCard, path: '/reports/financial' },
        { id: 'coupon-report', label: 'Coupon Report', icon: Ticket, path: '/reports/coupon' },
        { id: 'expense-report', label: 'Expense Report', icon: FileBarChart, path: '/reports/expense' }
      ]
    },
    {
      id: 'hr-management',
      label: 'HR Management',
      icon: UsersRound,
      isExpandable: true,
      subItems: [
        { id: 'employees', label: 'Employees', icon: Users, path: '/hr/employees' },
        { id: 'departments', label: 'Departments', icon: Boxes, path: '/hr/departments' },
        { id: 'designations', label: 'Designations', icon: Star, path: '/hr/designations' }
      ]
    },
    {
      id: 'cms',
      label: 'CMS',
      icon: FileImage,
      path: '/cms'

      
    },

    {
      id: 'expenses',
      label: 'Expenses',
      icon: Receipt,
      isExpandable: true,
      subItems: [
        { id: 'expenses-list', label: 'Expenses', icon: Receipt, path: '/expenses/expenses' },
        { id: 'expense-categories', label: 'Expense Categories', icon: Layers, path: '/expenses/categories' }
      ]
    },
    {
      id: 'archived-bookings',
      label: 'Archived Bookings',
      icon: Archive,
      path: '/archived-bookings'
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      path: '/settings',
    },
  ]

  const toggleMenu = (menuId) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuId]: !prev[menuId]
    }))
  }

  // Auto-expand parent menu based on current pathname
  useEffect(() => {
    menuItems.forEach((item) => {
      if (item.isExpandable && item.subItems) {
        const hasActiveChild = item.subItems.some(subItem => pathname === subItem.path)
        if (hasActiveChild) {
          setExpandedMenus(prev => ({
            ...prev,
            [item.id]: true
          }))
          // Find and set active sub-item
          const activeSubItem = item.subItems.find(subItem => pathname === subItem.path)
          if (activeSubItem) {
            setActiveItem(activeSubItem.id)
          }
        }
      } else if (item.path === pathname) {
        setActiveItem(item.id)
      }
    })
  }, [pathname])

  const handleItemClick = (item, e) => {
    if (item.isExpandable) {
      e.preventDefault()
      toggleMenu(item.id)
    } else {
      setActiveItem(item.id)
      if (window.innerWidth < 1024) {
        setIsOpen(false)
      }
    }
  }

  const handleSubItemClick = (parentId, subItem, e) => {
    setActiveItem(subItem.id)
    if (window.innerWidth < 1024) {
      setIsOpen(false)
    }
  }

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* 2030 Premium Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-[#472F97] transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 flex flex-col`}
      >
        {/* Logo Header - Hidden on mobile since we have mobile header */}
        <div className="h-16 lg:h-20 flex items-center justify-between gap-2 px-3 lg:px-4 border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-11 h-11 lg:w-14 lg:h-14 bg-white rounded-lg lg:rounded-xl flex items-center justify-center overflow-hidden shrink-0">
              {hotelInfo.logo ? (
                <img
                  src={hotelInfo.logo}
                  alt={hotelInfo.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Hotel className="w-5 h-5 lg:w-6 lg:h-6 text-[#472F97]" />
              )}
            </div>
            <div className="min-w-0 flex-1 overflow-hidden">
              <h1 className="text-xs lg:text-sm font-semibold tracking-tight text-white truncate leading-tight">{hotelInfo.name}</h1>
              <p className="text-[9px] lg:text-[10px] text-white/70 hidden lg:block leading-tight mt-0.5">Management System</p>
            </div>
          </div>
          {/* Close button for mobile */}
          <button
            onClick={() => setIsOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 transition-colors shrink-0"
          >
            <ChevronRight className="w-4 h-4 text-white/70 rotate-180" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 lg:py-6 px-3 lg:px-4 space-y-1 scrollbar-hide">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isExpanded = expandedMenus[item.id]
            const isActive = activeItem === item.id

            return (
              <div key={item.id}>
                {/* Main Menu Item */}
                {item.isExpandable ? (
                  <button
                    onClick={(e) => handleItemClick(item, e)}
                    className={`w-full flex items-center justify-between px-4 py-2 rounded-xl transition-all duration-200 group ${
                      isActive && !item.isExpandable
                        ? 'bg-[#5B3FB8] text-white'
                        : 'text-white/90 hover:bg-[#3d2680]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-5 h-5 ${isActive && !item.isExpandable ? 'text-white' : 'text-white/80'}`} />
                      <span className="text-[13px] font-medium tracking-tight">{item.label}</span>
                    </div>
                    {item.isExpandable && (
                      <ChevronDown className={`w-4 h-4 text-white/70 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                    )}
                  </button>
                ) : (
                  <Link
                    href={item.path}
                    onClick={(e) => handleItemClick(item, e)}
                    className={`w-full flex items-center gap-3 px-4 py-2 rounded-xl transition-all duration-200 group ${
                      isActive
                        ? 'bg-[#5B3FB8] text-white'
                        : 'text-white/90 hover:bg-[#3d2680]'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-white/80'}`} />
                    <span className="text-[13px] font-medium tracking-tight">{item.label}</span>
                  </Link>
                )}

                {/* Sub Menu Items */}
                {item.isExpandable && isExpanded && (
                  <div className="mt-1 ml-4 space-y-0.5 border-l border-white/20 pl-4">
                    {item.subItems.map((subItem) => {
                      const SubIcon = subItem.icon
                      const isSubActive = activeItem === subItem.id

                      return (
                        <Link
                          key={subItem.id}
                          href={subItem.path}
                          onClick={(e) => handleSubItemClick(item.id, subItem, e)}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[12px] transition-all duration-200 ${
                            isSubActive
                              ? 'bg-[#5B3FB8] text-white font-medium'
                              : 'text-white/80 hover:bg-[#3d2680] hover:text-white'
                          }`}
                        >
                          <SubIcon className={`w-4 h-4 ${isSubActive ? 'text-white' : 'text-white/70'}`} />
                          <span className="tracking-tight">{subItem.label}</span>
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="px-3 lg:px-4 py-3 lg:py-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 lg:px-4 py-2 lg:py-2.5 rounded-lg lg:rounded-xl text-red-400 hover:bg-[#3d2680] transition-all duration-200"
          >
            <LogOut className="w-4 h-4 lg:w-5 lg:h-5" />
            <span className="text-xs lg:text-[13px] font-medium tracking-tight">Logout</span>
          </button>
        </div>
      </aside>

      {/* Custom Scrollbar Styles */}
      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }

        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </>
  )
}
