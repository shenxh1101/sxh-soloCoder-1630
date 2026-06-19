import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  BarChart3,
  Settings,
  MessageSquareHeart,
} from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';

interface MenuItem {
  label: string;
  path: string;
  icon: React.ElementType;
}

const menuItems: MenuItem[] = [
  { label: '仪表盘', path: '/', icon: LayoutDashboard },
  { label: '客户管理', path: '/customers', icon: Users },
  { label: '订单管理', path: '/orders', icon: ClipboardList },
  { label: '回访看板', path: '/follow-up', icon: MessageSquareHeart },
  { label: '统计报表', path: '/statistics', icon: BarChart3 },
  { label: '基础配置', path: '/settings', icon: Settings },
];

interface SidebarProps {
  className?: string;
  collapsed?: boolean;
}

export default function Sidebar({ className, collapsed = false }: SidebarProps) {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={cn(
        'flex flex-col bg-primary-600 text-white transition-all duration-300',
        collapsed ? 'w-16' : 'w-60',
        className
      )}
    >
      <div className="flex items-center h-16 px-4 border-b border-primary-700">
        {!collapsed && (
          <span className="text-xl font-bold tracking-wide">门窗店管理</span>
        )}
        {collapsed && (
          <div className="w-8 h-8 bg-accent-500 rounded-lg flex items-center justify-center font-bold mx-auto">
            门
          </div>
        )}
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={cn(
                    'flex items-center px-3 py-2.5 rounded-lg transition-all duration-200',
                    'hover:bg-primary-700/50',
                    active
                      ? 'bg-primary-700 text-white shadow-inner'
                      : 'text-primary-100 hover:text-white'
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className={cn('flex-shrink-0', collapsed ? 'w-6 h-6 mx-auto' : 'w-5 h-5 mr-3')} />
                  {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-primary-700">
        {!collapsed && (
          <div className="flex items-center">
            <div className="w-9 h-9 bg-primary-500 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-medium">管</span>
            </div>
            <div className="ml-3 overflow-hidden">
              <p className="text-sm font-medium truncate">管理员</p>
              <p className="text-xs text-primary-300 truncate">admin@example.com</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-9 h-9 bg-primary-500 rounded-full flex items-center justify-center mx-auto">
            <span className="text-sm font-medium">管</span>
          </div>
        )}
      </div>
    </aside>
  );
}
