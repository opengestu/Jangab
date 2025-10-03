
import React from "react";
import { NavLink } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookIcon, Users, CalendarIcon } from "lucide-react";

const navigationItems = [
  {
    title: "Apprendre",
    href: "/educational-resources",
    icon: <BookIcon className="w-5 h-5" />,
    description: "Accédez aux ressources éducatives",
    color: "bg-green-500"
  }
];

export function QuickNavigation() {
  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        <h3 className="text-lg font-semibold mb-4">Navigation rapide</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {navigationItems.map((item) => (
            <NavLink key={item.href} to={item.href}>
              <Button
                variant="outline"
                className="h-auto p-4 flex flex-col items-center gap-2 hover:bg-gray-50 transition-colors w-full"
              >
                <div className={`${item.color} text-white rounded-full p-2`}>
                  {item.icon}
                </div>
                <div className="text-center">
                  <div className="font-medium text-sm">{item.title}</div>
                  <div className="text-xs text-muted-foreground hidden md:block">
                    {item.description}
                  </div>
                </div>
              </Button>
            </NavLink>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
