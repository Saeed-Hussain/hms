"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { getCurrentCurrencySymbol } from '@/lib/currency';
import {
  LayoutDashboard,
  Calendar,
  DoorOpen,
  Users,
  DollarSign,
  Building2,
  CalendarCheck,
  BedDouble,
  Clock,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Eye,
  Plus,
  CreditCard,
  AlertCircle,
  CheckCircle,
  XCircle,
  Activity,
  PieChart,
  BarChart3,
  Utensils,
  Receipt
} from 'lucide-react';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
    totalRevenue: 0,
    paidRevenue: 0,
    pendingRevenue: 0,
    totalRooms: 0,
    occupiedRooms: 0,
    availableRooms: 0,
    totalHalls: 0,
    bookedHalls: 0,
    totalGuests: 0,
    vipGuests: 0,
    todayCheckins: 0,
    todayCheckouts: 0,
    totalEmployees: 0,
    totalExpenses: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [todayActivities, setTodayActivities] = useState([]);
  const [occupancyData, setOccupancyData] = useState([]);
  const [currency, setCurrency] = useState('$');

  useEffect(() => {
    const userStr = localStorage.getItem('hotel_user');
    if (userStr) {
      setUser(JSON.parse(userStr));
    }

    setCurrency(getCurrentCurrencySymbol());

    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Get user_id from localStorage
      const userStr = localStorage.getItem('hotel_user');
      if (!userStr) {
        setLoading(false);
        return;
      }
      const currentUser = JSON.parse(userStr);
      const currentUserId = currentUser.id;

      const [
        bookingsRes,
        roomsRes,
        hallsRes,
        guestsRes,
        employeesRes,
        expensesRes,
        bookedRoomsRes,
        bookedHallsRes
      ] = await Promise.all([
        supabase.from('bookings').select(`
          *,
          guests (id, full_name, phone, is_vip),
          booked_rooms (room_id, rooms (room_number, room_types (title))),
          booked_halls (hall_id, halls (hall_number, hall_types (title)))
        `).eq('user_id', currentUserId).order('created_at', { ascending: false }),
        supabase.from('rooms').select('*, room_types (title)').eq('user_id', currentUserId),
        supabase.from('halls').select('*').eq('user_id', currentUserId),
        supabase.from('guests').select('*').eq('user_id', currentUserId),
        supabase.from('employees').select('id').eq('user_id', currentUserId),
        supabase.from('expenses').select('amount').eq('user_id', currentUserId),
        supabase.from('booked_rooms').select('room_id, status').eq('user_id', currentUserId),
        supabase.from('booked_halls').select('hall_id, status').eq('user_id', currentUserId)
      ]);

      const bookings = bookingsRes.data || [];
      const rooms = roomsRes.data || [];
      const halls = hallsRes.data || [];
      const guests = guestsRes.data || [];
      const employees = employeesRes.data || [];
      const expenses = expensesRes.data || [];
      const bookedRooms = bookedRoomsRes.data || [];
      const bookedHalls = bookedHallsRes.data || [];

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const totalRevenue = bookings.reduce((sum, b) => sum + (parseFloat(b.total_amount) || 0), 0);
      const paidRevenue = bookings.reduce((sum, b) => sum + (parseFloat(b.paid_amount) || 0), 0);

      const occupiedRoomIds = new Set(
        bookedRooms
          .filter(br => br.status === 'booked' || br.status === 'checked_in')
          .map(br => br.room_id)
      );

      const todayCheckins = bookings.filter(b => {
        const checkIn = new Date(b.check_in);
        return checkIn >= today && checkIn < tomorrow;
      }).length;

      const todayCheckouts = bookings.filter(b => {
        const checkOut = new Date(b.check_out);
        return checkOut >= today && checkOut < tomorrow;
      }).length;

      const totalExpenses = expenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);

      setStats({
        totalBookings: bookings.length,
        pendingBookings: bookings.filter(b => b.booking_status === 'pending').length,
        confirmedBookings: bookings.filter(b => b.booking_status === 'confirmed' || b.booking_status === 'success').length,
        cancelledBookings: bookings.filter(b => b.booking_status === 'cancelled').length,
        totalRevenue,
        paidRevenue,
        pendingRevenue: totalRevenue - paidRevenue,
        totalRooms: rooms.length,
        occupiedRooms: occupiedRoomIds.size,
        availableRooms: rooms.length - occupiedRoomIds.size,
        totalHalls: halls.length,
        bookedHalls: bookedHalls.filter(bh => bh.status === 'booked').length,
        totalGuests: guests.length,
        vipGuests: guests.filter(g => g.is_vip).length,
        todayCheckins,
        todayCheckouts,
        totalEmployees: employees.length,
        totalExpenses
      });

      setRecentBookings(bookings.slice(0, 5));

      const activities = bookings.slice(0, 6).map(booking => {
        const createdAt = new Date(booking.created_at);
        const now = new Date();
        const diffMs = now - createdAt;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        let timeAgo;
        if (diffDays > 0) timeAgo = `${diffDays}d ago`;
        else if (diffHours > 0) timeAgo = `${diffHours}h ago`;
        else timeAgo = `${diffMins}m ago`;

        return {
          id: booking.id,
          type: booking.payment_status === 'success' ? 'payment' :
                booking.booking_status === 'confirmed' ? 'checkin' : 'booking',
          guest: booking.guests?.full_name || 'Guest',
          room: booking.booking_type === 'room'
            ? booking.booked_rooms?.[0]?.rooms?.room_number
              ? `Room ${booking.booked_rooms[0].rooms.room_number}`
              : 'Room'
            : booking.booked_halls?.[0]?.halls?.hall_number
              ? `Hall ${booking.booked_halls[0].halls.hall_number}`
              : 'Hall',
          amount: `${currency}${booking.total_amount || 0}`,
          time: timeAgo
        };
      });
      setTodayActivities(activities);

      const roomTypeOccupancy = {};
      rooms.forEach(room => {
        const typeName = room.room_types?.title || 'Unknown';
        if (!roomTypeOccupancy[typeName]) {
          roomTypeOccupancy[typeName] = { total: 0, occupied: 0 };
        }
        roomTypeOccupancy[typeName].total++;
        if (occupiedRoomIds.has(room.id)) {
          roomTypeOccupancy[typeName].occupied++;
        }
      });

      setOccupancyData(Object.entries(roomTypeOccupancy).map(([name, data]) => ({
        name,
        total: data.total,
        occupied: data.occupied,
        percentage: data.total > 0 ? Math.round((data.occupied / data.total) * 100) : 0
      })));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'success':
      case 'confirmed':
      case 'paid':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'pending':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'cancelled':
      case 'failed':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-neutral-50 text-neutral-700 border-neutral-200';
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'checkin':
        return <CalendarCheck className="w-4 h-4 text-white" />;
      case 'payment':
        return <DollarSign className="w-4 h-4 text-white" />;
      case 'checkout':
        return <Clock className="w-4 h-4 text-white" />;
      case 'booking':
        return <Calendar className="w-4 h-4 text-white" />;
      default:
        return <Activity className="w-4 h-4 text-white" />;
    }
  };

  const occupancyRate = stats.totalRooms > 0
    ? Math.round((stats.occupiedRooms / stats.totalRooms) * 100)
    : 0;

  return (
    <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
            Welcome back, {user?.full_name || 'Admin'}
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Here's what's happening with your hotel today
          </p>
        </div>

        {/* Main Stats Cards - Compact Design like Rooms Page */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
          {/* Total Bookings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-[#F5F3FF] rounded-xl border border-neutral-200 p-2.5 sm:p-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] sm:text-xs text-neutral-500">Total Bookings</p>
                {loading ? (
                  <div className="h-5 sm:h-6 w-10 sm:w-12 bg-neutral-100 rounded animate-pulse mt-0.5"></div>
                ) : (
                  <p className="text-base sm:text-lg font-semibold text-neutral-900 mt-0.5">{stats.totalBookings}</p>
                )}
              </div>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#472F97] flex items-center justify-center">
                <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
              </div>
            </div>
          </motion.div>

          {/* Total Revenue */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-[#F5F3FF] rounded-xl border border-neutral-200 p-2.5 sm:p-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] sm:text-xs text-neutral-500">Total Revenue</p>
                {loading ? (
                  <div className="h-5 sm:h-6 w-14 sm:w-16 bg-neutral-100 rounded animate-pulse mt-0.5"></div>
                ) : (
                  <p className="text-base sm:text-lg font-semibold text-neutral-900 mt-0.5">
                    {currency}{stats.totalRevenue.toLocaleString()}
                  </p>
                )}
              </div>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#472F97] flex items-center justify-center">
                <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
              </div>
            </div>
          </motion.div>

          {/* Room Occupancy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-[#F5F3FF] rounded-xl border border-neutral-200 p-2.5 sm:p-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] sm:text-xs text-neutral-500">Room Occupancy</p>
                {loading ? (
                  <div className="h-5 sm:h-6 w-10 sm:w-12 bg-neutral-100 rounded animate-pulse mt-0.5"></div>
                ) : (
                  <p className="text-base sm:text-lg font-semibold text-neutral-900 mt-0.5">
                    {stats.occupiedRooms}/{stats.totalRooms}
                  </p>
                )}
              </div>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#472F97] flex items-center justify-center">
                <BedDouble className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
              </div>
            </div>
          </motion.div>

          {/* Total Guests */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-[#F5F3FF] rounded-xl border border-neutral-200 p-2.5 sm:p-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] sm:text-xs text-neutral-500">Total Guests</p>
                {loading ? (
                  <div className="h-5 sm:h-6 w-8 sm:w-10 bg-neutral-100 rounded animate-pulse mt-0.5"></div>
                ) : (
                  <p className="text-base sm:text-lg font-semibold text-neutral-900 mt-0.5">{stats.totalGuests}</p>
                )}
              </div>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#472F97] flex items-center justify-center">
                <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Secondary Stats - Compact Design */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2 sm:gap-3">
          {[
            { label: "Today's Check-ins", value: stats.todayCheckins, icon: CalendarCheck },
            { label: "Today's Check-outs", value: stats.todayCheckouts, icon: Clock },
            { label: 'Available Rooms', value: stats.availableRooms, icon: DoorOpen },
            { label: 'Booked Halls', value: `${stats.bookedHalls}/${stats.totalHalls}`, icon: Building2 },
            { label: 'Employees', value: stats.totalEmployees, icon: Users },
            { label: 'Expenses', value: `${currency}${stats.totalExpenses.toLocaleString()}`, icon: Receipt },
          ].map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.05 }}
              className="bg-[#F5F3FF] rounded-xl border border-neutral-200 p-2.5 sm:p-3"
            >
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#472F97] flex items-center justify-center">
                  <item.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                </div>
                <div>
                  <p className="text-[9px] sm:text-[10px] text-neutral-500">{item.label}</p>
                  <p className="text-xs sm:text-sm font-semibold text-neutral-900">{item.value}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 sm:gap-3">
          {/* Recent Bookings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2 bg-white rounded-xl border border-neutral-200 overflow-hidden"
          >
            <div className="px-3 sm:px-4 py-2.5 sm:py-3 border-b border-neutral-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#472F97] flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-xs sm:text-sm font-semibold text-neutral-900">Recent Bookings</h2>
              </div>
              <Link
                href="/bookings"
                className="flex items-center gap-1 text-[10px] sm:text-xs text-[#472F97] hover:text-[#3a2578] transition-colors"
              >
                View All
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div>
              <table className="w-full">
                <thead className="bg-neutral-50 border-b border-neutral-200">
                  <tr>
                    <th className="px-2 md:px-3 py-2 md:py-2.5 text-left text-[9px] md:text-[10px] font-semibold text-neutral-500 uppercase tracking-wider w-[8%]">#</th>
                    <th className="px-2 md:px-3 py-2 md:py-2.5 text-left text-[9px] md:text-[10px] font-semibold text-neutral-500 uppercase tracking-wider w-[22%]">Guest</th>
                    <th className="px-2 md:px-3 py-2 md:py-2.5 text-left text-[9px] md:text-[10px] font-semibold text-neutral-500 uppercase tracking-wider w-[18%]">Room/Hall</th>
                    <th className="px-2 md:px-3 py-2 md:py-2.5 text-left text-[9px] md:text-[10px] font-semibold text-neutral-500 uppercase tracking-wider w-[20%]">Check In</th>
                    <th className="px-2 md:px-3 py-2 md:py-2.5 text-left text-[9px] md:text-[10px] font-semibold text-neutral-500 uppercase tracking-wider w-[18%]">Status</th>
                    <th className="px-2 md:px-3 py-2 md:py-2.5 text-right text-[9px] md:text-[10px] font-semibold text-neutral-500 uppercase tracking-wider w-[14%]">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {loading ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td className="px-2 md:px-3 py-2 md:py-2.5"><div className="h-3 w-6 bg-neutral-100 rounded"></div></td>
                        <td className="px-2 md:px-3 py-2 md:py-2.5"><div className="h-3 w-20 bg-neutral-100 rounded"></div></td>
                        <td className="px-2 md:px-3 py-2 md:py-2.5"><div className="h-3 w-16 bg-neutral-100 rounded"></div></td>
                        <td className="px-2 md:px-3 py-2 md:py-2.5"><div className="h-3 w-14 bg-neutral-100 rounded"></div></td>
                        <td className="px-2 md:px-3 py-2 md:py-2.5"><div className="h-3 w-14 bg-neutral-100 rounded"></div></td>
                        <td className="px-2 md:px-3 py-2 md:py-2.5"><div className="h-3 w-10 bg-neutral-100 rounded ml-auto"></div></td>
                      </tr>
                    ))
                  ) : recentBookings.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-2 md:px-3 py-4 md:py-6 text-center">
                        <Calendar className="w-7 h-7 md:w-8 md:h-8 text-neutral-300 mx-auto mb-2" />
                        <p className="text-[10px] md:text-xs text-neutral-500">No bookings yet</p>
                      </td>
                    </tr>
                  ) : (
                    recentBookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-neutral-50 transition-colors">
                        <td className="px-2 md:px-3 py-2 md:py-2.5 text-[10px] md:text-[11px] font-medium text-neutral-400">{booking.id}</td>
                        <td className="px-2 md:px-3 py-2 md:py-2.5 text-[11px] md:text-xs font-medium text-neutral-900 truncate max-w-0">
                          {booking.guests?.full_name || 'N/A'}
                        </td>
                        <td className="px-2 md:px-3 py-2 md:py-2.5 text-[11px] md:text-xs text-neutral-600 truncate max-w-0">
                          {booking.booking_type === 'room'
                            ? booking.booked_rooms?.[0]?.rooms?.room_number
                              ? `Room ${booking.booked_rooms[0].rooms.room_number}`
                              : 'Room'
                            : booking.booked_halls?.[0]?.halls?.hall_number
                              ? `Hall ${booking.booked_halls[0].halls.hall_number}`
                              : 'Hall'}
                        </td>
                        <td className="px-2 md:px-3 py-2 md:py-2.5 text-[10px] md:text-[11px] text-neutral-600 whitespace-nowrap">
                          {formatDate(booking.check_in)}
                        </td>
                        <td className="px-2 md:px-3 py-2 md:py-2.5">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] md:text-[10px] font-medium border whitespace-nowrap ${getStatusColor(booking.booking_status)}`}>
                            {booking.booking_status?.charAt(0).toUpperCase() + booking.booking_status?.slice(1) || 'Pending'}
                          </span>
                        </td>
                        <td className="px-2 md:px-3 py-2 md:py-2.5 text-[11px] md:text-xs font-semibold text-neutral-900 text-right whitespace-nowrap">
                          {currency}{booking.total_amount || 0}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Today's Activities */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="bg-white rounded-xl border border-neutral-200 overflow-hidden"
          >
            <div className="px-3 sm:px-4 py-2.5 sm:py-3 border-b border-neutral-200">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#472F97] flex items-center justify-center">
                  <Activity className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-xs sm:text-sm font-semibold text-neutral-900">Recent Activities</h2>
              </div>
            </div>

            <div className="p-2.5 sm:p-3 space-y-2 max-h-[320px] overflow-y-auto scrollbar-hide">
              {loading ? (
                [...Array(4)].map((_, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 bg-[#F5F3FF] rounded-lg animate-pulse">
                    <div className="w-7 h-7 bg-neutral-200 rounded-lg"></div>
                    <div className="flex-1">
                      <div className="h-2.5 w-16 bg-neutral-200 rounded mb-1"></div>
                      <div className="h-2 w-12 bg-neutral-200 rounded"></div>
                    </div>
                  </div>
                ))
              ) : todayActivities.length === 0 ? (
                <div className="text-center py-3 sm:py-4">
                  <Activity className="w-6 h-6 sm:w-7 sm:h-7 text-neutral-300 mx-auto mb-2" />
                  <p className="text-[10px] sm:text-xs text-neutral-500">No recent activities</p>
                </div>
              ) : (
                todayActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center gap-2 p-1.5 sm:p-2 bg-[#F5F3FF] hover:bg-[#EDE9FE] rounded-lg transition-colors"
                  >
                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-[#472F97] flex items-center justify-center">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] sm:text-xs font-medium text-neutral-900 truncate">{activity.guest}</p>
                      <p className="text-[9px] sm:text-[10px] text-neutral-500">{activity.room}</p>
                    </div>
                    <span className="text-[9px] sm:text-[10px] text-neutral-400">{activity.time}</span>
                  </div>
                ))
              )}
            </div>

            <div className="p-2.5 sm:p-3 border-t border-neutral-200">
              <Link
                href="/bookings"
                className="block w-full py-1.5 sm:py-2 bg-[#472F97] hover:bg-[#3a2578] text-white text-center rounded-lg text-[11px] sm:text-xs font-medium transition-colors"
              >
                View All Activities
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 sm:gap-3">
          {/* Occupancy by Room Type */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="lg:col-span-2 bg-white rounded-xl border border-neutral-200 overflow-hidden"
          >
            <div className="px-3 sm:px-4 py-2.5 sm:py-3 border-b border-neutral-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#472F97] flex items-center justify-center">
                  <PieChart className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-xs sm:text-sm font-semibold text-neutral-900">Occupancy by Room Type</h2>
              </div>
            </div>

            <div className="p-3 sm:p-4">
              {loading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-2.5 w-20 bg-neutral-200 rounded mb-1.5"></div>
                      <div className="h-1.5 bg-neutral-200 rounded"></div>
                    </div>
                  ))}
                </div>
              ) : occupancyData.length === 0 ? (
                <div className="text-center py-3 sm:py-4">
                  <BarChart3 className="w-6 h-6 sm:w-7 sm:h-7 text-neutral-300 mx-auto mb-2" />
                  <p className="text-[10px] sm:text-xs text-neutral-500">No room types configured</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {occupancyData.map((item, index) => (
                    <div key={item.name}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] sm:text-xs font-medium text-neutral-700">{item.name}</span>
                        <span className="text-[9px] sm:text-[10px] text-neutral-500">
                          {item.occupied}/{item.total} ({item.percentage}%)
                        </span>
                      </div>
                      <div className="h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.percentage}%` }}
                          transition={{ delay: 0.6 + index * 0.1, duration: 0.5 }}
                          className="h-full rounded-full bg-[#472F97]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="bg-white rounded-xl border border-neutral-200 overflow-hidden"
          >
            <div className="px-3 sm:px-4 py-2.5 sm:py-3 border-b border-neutral-200">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#472F97] flex items-center justify-center">
                  <Plus className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-xs sm:text-sm font-semibold text-neutral-900">Quick Actions</h2>
              </div>
            </div>

            <div className="p-2.5 sm:p-3 space-y-2">
              <Link
                href="/guests"
                className="flex items-center gap-2 p-1.5 sm:p-2 bg-[#F5F3FF] hover:bg-[#EDE9FE] rounded-lg transition-colors group"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#472F97] flex items-center justify-center">
                  <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                </div>
                <span className="text-[11px] sm:text-xs font-medium text-neutral-700 group-hover:text-neutral-900">Manage Guests</span>
                <ArrowRight className="w-3 h-3 text-neutral-400 ml-auto" />
              </Link>

              <Link
                href="/hotel-config/rooms"
                className="flex items-center gap-2 p-1.5 sm:p-2 bg-[#F5F3FF] hover:bg-[#EDE9FE] rounded-lg transition-colors group"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#472F97] flex items-center justify-center">
                  <BedDouble className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                </div>
                <span className="text-[11px] sm:text-xs font-medium text-neutral-700 group-hover:text-neutral-900">Manage Rooms</span>
                <ArrowRight className="w-3 h-3 text-neutral-400 ml-auto" />
              </Link>

              <Link
                href="/reports/financial"
                className="flex items-center gap-2 p-1.5 sm:p-2 bg-[#F5F3FF] hover:bg-[#EDE9FE] rounded-lg transition-colors group"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#472F97] flex items-center justify-center">
                  <BarChart3 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                </div>
                <span className="text-[11px] sm:text-xs font-medium text-neutral-700 group-hover:text-neutral-900">View Reports</span>
                <ArrowRight className="w-3 h-3 text-neutral-400 ml-auto" />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Booking Status Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-xl border border-neutral-200 overflow-hidden"
        >
          <div className="px-3 sm:px-4 py-2.5 sm:py-3 border-b border-neutral-200">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#472F97] flex items-center justify-center">
                <BarChart3 className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-xs sm:text-sm font-semibold text-neutral-900">Booking Status Summary</h2>
            </div>
          </div>

          <div className="p-3 sm:p-4 grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
            <div className="bg-[#F5F3FF] rounded-lg p-2.5 sm:p-3 border border-neutral-200">
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1">
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-[#472F97] flex items-center justify-center">
                  <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
                </div>
                <span className="text-[9px] sm:text-[10px] font-medium text-neutral-600">Pending</span>
              </div>
              <p className="text-base sm:text-lg font-semibold text-neutral-900">{stats.pendingBookings}</p>
            </div>

            <div className="bg-[#F5F3FF] rounded-lg p-2.5 sm:p-3 border border-neutral-200">
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1">
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-[#472F97] flex items-center justify-center">
                  <CheckCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
                </div>
                <span className="text-[9px] sm:text-[10px] font-medium text-neutral-600">Confirmed</span>
              </div>
              <p className="text-base sm:text-lg font-semibold text-neutral-900">{stats.confirmedBookings}</p>
            </div>

            <div className="bg-[#F5F3FF] rounded-lg p-2.5 sm:p-3 border border-neutral-200">
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1">
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-[#472F97] flex items-center justify-center">
                  <XCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
                </div>
                <span className="text-[9px] sm:text-[10px] font-medium text-neutral-600">Cancelled</span>
              </div>
              <p className="text-base sm:text-lg font-semibold text-neutral-900">{stats.cancelledBookings}</p>
            </div>

            <div className="bg-[#F5F3FF] rounded-lg p-2.5 sm:p-3 border border-neutral-200">
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1">
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-[#472F97] flex items-center justify-center">
                  <CreditCard className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
                </div>
                <span className="text-[9px] sm:text-[10px] font-medium text-neutral-600">Pending Payment</span>
              </div>
              <p className="text-base sm:text-lg font-semibold text-neutral-900">{currency}{stats.pendingRevenue.toLocaleString()}</p>
            </div>
          </div>
        </motion.div>
      </div>
  );
}
