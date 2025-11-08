import { 
  Shield, 
  Users, 
  Image, 
  FileEdit, 
  Trash2, 
  UserCog, 
  Settings, 
  FileText,
  Home,
  ShieldCheck
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const menuItems = [
  { title: "Overview", url: "/owner", icon: Home, end: true },
  { title: "Photo Moderation", url: "/owner/moderation/photos", icon: Image },
  { title: "Profile Edits", url: "/owner/moderation/edits", icon: FileEdit },
  { title: "Deletion Requests", url: "/owner/deletions", icon: Trash2 },
  { title: "Admin Employees", url: "/owner/admins", icon: UserCog },
  { title: "People Management", url: "/owner/people", icon: Users },
  { title: "Permissions", url: "/owner/permissions", icon: ShieldCheck },
  { title: "Safety Settings", url: "/owner/settings", icon: Settings },
  { title: "Audit Logs", url: "/owner/audit", icon: FileText },
];

export function OwnerSidebar() {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <div className="p-4 border-b">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            {!isCollapsed && <h2 className="font-bold text-lg">Owner Console</h2>}
          </div>
        </div>

        <SidebarGroup>
          <SidebarGroupLabel>Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      end={item.end}
                      className="hover:bg-muted/50" 
                      activeClassName="bg-muted text-primary font-medium"
                    >
                      <item.icon className="h-4 w-4" />
                      {!isCollapsed && <span className="ml-2">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
