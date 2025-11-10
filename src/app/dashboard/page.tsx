import React from 'react';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar, Clock, Users, BarChart2, ArrowUp, ArrowDown } from 'lucide-react';

export default async function DashboardPage() {
  const session = await auth();

  if (!session) {
    redirect('/auth/signin');
  }

  const stats = [
    {
      title: 'Total Kunjungan',
      value: '1,234',
      icon: <Users className="h-6 w-6 text-blue-500" />,
      change: '+12% dari bulan lalu',
    },
    {
      title: 'Rata-rata Waktu',
      value: '5:24',
      unit: 'menit',
      icon: <Clock className="h-6 w-6 text-green-500" />,
      change: '+2% dari bulan lalu',
    },
    {
      title: 'Aktivitas Bulan Ini',
      value: '24',
      icon: <Calendar className="h-6 w-6 text-yellow-500" />,
      change: '+4 dari bulan lalu',
    },
    {
      title: 'Kinerja',
      value: '89',
      unit: '%',
      icon: <BarChart2 className="h-6 w-6 text-purple-500" />,
      change: '+5.4% dari bulan lalu',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Selamat datang kembali, <span className="font-medium text-primary">{session.user?.name || 'Pengguna'}</span>!
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => {
          const isPositive = stat.change.startsWith('+');
          return (
            <Card key={i} className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {stat.title}
                </CardTitle>
                <div className="p-2 rounded-md bg-primary/10 text-primary">
                  {React.cloneElement(stat.icon, { className: 'h-5 w-5' })}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline">
                  <span className="text-2xl font-bold text-gray-900 dark:text-white">
                    {stat.value}
                  </span>
                  {stat.unit && (
                    <span className="ml-1 text-sm font-medium text-gray-500 dark:text-gray-400">
                      {stat.unit}
                    </span>
                  )}
                </div>
                <div className={`mt-2 flex items-center text-xs ${isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {isPositive ? (
                    <ArrowUp className="h-3 w-3 mr-1" />
                  ) : (
                    <ArrowDown className="h-3 w-3 mr-1" />
                  )}
                  {stat.change}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">Ringkasan Aktivitas</CardTitle>
                <CardDescription className="text-sm text-gray-500 dark:text-gray-400">Aktivitas 30 hari terakhir</CardDescription>
              </div>
              <select className="text-sm border border-gray-300 dark:border-gray-600 rounded-md px-2 py-1 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200">
                <option>30 Hari</option>
                <option>7 Hari</option>
                <option>Hari Ini</option>
              </select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex flex-col items-center justify-center rounded-lg bg-gray-50 dark:bg-gray-700/30 p-4">
              <BarChart2 className="h-12 w-12 text-gray-300 dark:text-gray-600 mb-2" />
              <p className="text-gray-500 dark:text-gray-400 text-center">Grafik aktivitas akan ditampilkan di sini</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Data akan muncul setelah ada aktivitas</p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">Aktivitas Terbaru</CardTitle>
                <CardDescription className="text-sm text-gray-500 dark:text-gray-400">Aktivitas terbaru dari sistem</CardDescription>
              </div>
              <button className="text-sm text-primary hover:text-primary/80">Lihat Semua</button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { id: 1, user: 'Admin', action: 'membuat laporan baru', time: '2h yang lalu' },
                { id: 2, user: 'Manager', action: 'menyetujui permintaan', time: '5h yang lalu' },
                { id: 3, user: 'Tim Lapangan', action: 'mengupdate data', time: '1d yang lalu' },
                { id: 4, user: 'Sistem', action: 'backup otomatis', time: '1d yang lalu' },
              ].map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 group">
                  <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-sm font-medium">{activity.user.charAt(0)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      <span className="font-semibold">{activity.user}</span> {activity.action}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
