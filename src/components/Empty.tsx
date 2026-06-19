import { cn } from '@/lib/utils';
import { Inbox } from 'lucide-react';
import { type ReactNode } from 'react';

interface EmptyProps {
  description?: string;
  icon?: ReactNode;
  className?: string;
}

export default function Empty({
  description = '暂无数据',
  icon,
  className,
}: EmptyProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 text-gray-400',
        className
      )}
    >
      <div className="mb-4">
        {icon || <Inbox className="w-16 h-16 text-gray-300" />}
      </div>
      <p className="text-sm text-gray-500">{description}</p>
    </div>
  );
}
