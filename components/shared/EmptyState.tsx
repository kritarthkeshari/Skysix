import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export default function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="w-full flex flex-col items-center justify-center text-center py-20 px-6">
      <div className="w-16 h-16 rounded-full bg-blue-50 text-[#3b82f6] flex items-center justify-center mb-6">
        <Icon size={28} strokeWidth={1.5} />
      </div>
      <h3 className="text-2xl font-light text-[#1b5cb8] mb-2">{title}</h3>
      {description && (
        <p className="text-gray-500 font-light max-w-sm mb-6">{description}</p>
      )}
      {action}
    </div>
  );
}
