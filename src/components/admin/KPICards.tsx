import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: LucideIcon;
  loading?: boolean;
}

export const KPICard = ({ title, value, change, changeLabel, icon: Icon, loading }: KPICardProps) => {
  const isPositive = change !== undefined && change >= 0;
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2">
            <div className="h-8 bg-muted animate-pulse rounded" />
            <div className="h-4 bg-muted animate-pulse rounded w-24" />
          </div>
        ) : (
          <>
            <div className="text-2xl font-bold">{value}</div>
            {change !== undefined && (
              <div className="flex items-center text-xs text-muted-foreground mt-1">
                {isPositive ? (
                  <TrendingUp className="h-3 w-3 mr-1 text-accent" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1 text-destructive" />
                )}
                <span className={isPositive ? 'text-accent' : 'text-destructive'}>
                  {isPositive ? '+' : ''}{change}%
                </span>
                {changeLabel && <span className="ml-1">{changeLabel}</span>}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};
