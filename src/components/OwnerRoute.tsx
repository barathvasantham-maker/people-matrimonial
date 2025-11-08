import { Navigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { OwnerLayout } from "./owner/OwnerLayout";

export default function OwnerRoute({ children }: { children: React.ReactNode }) {
  const { isOwner, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isOwner) {
    return <Navigate to="/" replace />;
  }

  return <OwnerLayout>{children}</OwnerLayout>;
}
