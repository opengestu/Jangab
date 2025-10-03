
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface StatCardProps {
  title: string;
  value: string | number;
  subtext: string;
  icon: LucideIcon;
  bgColor?: string;
  link?: {
    to: string;
    text: string;
  };
  progress?: {
    value: number;
    icon: LucideIcon;
  };
  onRetry?: () => void;
}

export function StatCard({ 
  title, 
  value, 
  subtext, 
  icon: Icon, 
  bgColor = "bg-white",
  link,
  progress,
  onRetry
}: StatCardProps) {
  return (
    <Card className={`rounded-3xl border-0 shadow-sm ${bgColor}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center justify-between">
          <div className="flex items-center">
            <Icon className="mr-2 h-5 w-5" />
            {title}
          </div>
          {onRetry && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-6 w-6 p-0" 
              onClick={onRetry}
            >
              <RefreshCw className="h-3 w-3" />
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col">
          <div className="text-3xl font-bold">{value}</div>
          <div className="text-sm text-muted-foreground">{subtext}</div>
          {progress && (
            <div className={`mt-2 text-sm ${progress.value >= 0 ? 'text-green-600' : 'text-red-600'} flex items-center`}>
              <progress.icon className="h-4 w-4 mr-1" />
              <span>
                {progress.value > 0 ? '+' : ''}{progress.value}% vs la semaine dernière
              </span>
            </div>
          )}
          {link && (
            <div className="mt-2 text-sm text-muted-foreground">
              <Link to={link.to} className="text-primary hover:underline">
                {link.text}
              </Link>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
