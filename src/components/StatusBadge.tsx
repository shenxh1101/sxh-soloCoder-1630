import { cn } from '@/lib/utils';
import type { OrderStatus } from 'shared/types';

interface StatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

const statusConfig: Record<OrderStatus, { label: string; className: string }> = {
  ordered: {
    label: '已下单',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  producing: {
    label: '生产中',
    className: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  },
  shipped: {
    label: '已发货',
    className: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  pending_install: {
    label: '待安装',
    className: 'bg-orange-50 text-orange-700 border-orange-200',
  },
  completed: {
    label: '已完工',
    className: 'bg-green-50 text-green-700 border-green-200',
  },
};

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        config.className,
        className
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-60"></span>
      {config.label}
    </span>
  );
}
