
import { Badge } from "@/components/ui/badge";

type PriorityType = 'high' | 'medium' | 'low';

interface PriorityBadgeProps {
  priority: PriorityType;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const priorityInfo = getPriorityInfo(priority);
  
  return (
    <Badge variant="outline" className={priorityInfo.className}>
      {priorityInfo.label}
    </Badge>
  );
}

// Helper function to get priority information
export function getPriorityInfo(priority: string) {
  switch (priority) {
    case 'high':
      return { label: 'Haute', className: 'bg-red-100 text-red-800' };
    case 'medium':
      return { label: 'Moyenne', className: 'bg-blue-100 text-blue-800' };
    case 'low':
      return { label: 'Basse', className: 'bg-green-100 text-green-800' };
    default:
      return { label: 'Non définie', className: 'bg-gray-100 text-gray-800' };
  }
}
