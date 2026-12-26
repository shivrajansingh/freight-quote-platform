import React from 'react';
import { cn } from '../../utils/cn';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: React.ElementType;
    trend?: {
        value: number;
        label: string;
        positive?: boolean;
    };
    className?: string;
    iconColor?: string; // e.g., "text-blue-500"
    iconBg?: string;    // e.g., "bg-blue-50"
}

export function StatCard({
    title,
    value,
    icon: Icon,
    trend,
    className,
    iconColor = "text-secondary",
    iconBg = "bg-blue-50"
}: StatCardProps) {
    return (
        <div className={cn(
            "rounded-xl bg-surface p-6 shadow-sm border border-gray-100 transition-all hover:shadow-md",
            className
        )}>
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500">{title}</p>
                    <h3 className="mt-2 text-3xl font-bold text-primary">{value}</h3>
                </div>
                <div className={cn("rounded-lg p-3", iconBg)}>
                    <Icon className={cn("h-6 w-6", iconColor)} />
                </div>
            </div>

            {trend && (
                <div className="mt-4 flex items-center gap-2">
                    <span className={cn(
                        "flex items-center text-xs font-medium px-2 py-1 rounded-full",
                        trend.positive
                            ? "text-emerald-700 bg-emerald-50"
                            : "text-red-700 bg-red-50"
                    )}>
                        {trend.positive ? <ArrowUpRight className="mr-1 h-3 w-3" /> : <ArrowDownRight className="mr-1 h-3 w-3" />}
                        {trend.value}%
                    </span>
                    <span className="text-xs text-gray-400">{trend.label}</span>
                </div>
            )}
        </div>
    );
}
