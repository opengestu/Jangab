
import { CheckCircle2, RefreshCcw, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type StatusType = 'understood' | 'review' | 'notunderstood';

interface StatusBadgeProps {
  status: StatusType;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const statusInfo = getStatusInfo(status);
  
  return (
    <Badge variant="outline" className={statusInfo.className}>
      <div className="flex items-center">
        {statusInfo.icon}
        {statusInfo.label}
      </div>
    </Badge>
  );
}

// Helper function to get status information
export function getStatusInfo(status: string) {
  switch (status) {
    case 'understood':
      return { 
        label: 'Compris', 
        className: 'bg-green-100 text-green-800 hover:bg-green-200',
        icon: <CheckCircle2 className="h-4 w-4 mr-1" />,
        description: 'Concept bien assimilé'
      };
    case 'review':
      return { 
        label: 'À revoir', 
        className: 'bg-amber-100 text-amber-800 hover:bg-amber-200',
        icon: <RefreshCcw className="h-4 w-4 mr-1" />,
        description: 'À réviser dans les prochains jours'
      };
    case 'notunderstood':
      return { 
        label: 'Non compris', 
        className: 'bg-red-100 text-red-800 hover:bg-red-200',
        icon: <AlertCircle className="h-4 w-4 mr-1" />,
        description: 'Nécessite une attention particulière'
      };
    default:
      return { 
        label: 'Indéfini', 
        className: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
        icon: null,
        description: 'Statut non défini'
      };
  }
}
