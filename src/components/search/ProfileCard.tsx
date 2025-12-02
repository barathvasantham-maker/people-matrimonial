// src/components/search/ProfileCard.tsx
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function ProfileCard({ profile }: { profile: any }) {
  // Generate Tamil Nadu style ID: TN + DistrictCode + Serial
  const districtCode: Record<string, string> = {
    chennai: "CHE",
    coimbatore: "CBE",
    madurai: "MDU",
    tiruchirappalli: "TRY",
    salem: "SLM",
    tirunelveli: "TVL",
    tuticorin: "TUT",
    // add more if needed
  };

  const dist = profile.district?.toLowerCase() || "che";
  const code = districtCode[dist] || "CHE";
  const serial = String(profile.id || 1).padStart(2, "0");
  const profileId = `TN${code}${serial}`;

  return (
    <Card className="hover:shadow-xl transition-all duration-300 border">
      <CardHeader className="p-0 relative">
        <img
          src={profile.photos?.[0] || "/default-avatar.jpg"}
          alt={profile.name}
          className="w-full h-64 object-cover rounded-t-lg"
        />
        <div className="absolute top-3 left-3">
          <Badge className="bg-green-600 text-white">Verified</Badge>
        </div>
        <div className="absolute top-3 right-3 bg-black/70 text-white px-3 py-1 rounded text-sm font-bold">
          {profileId}
        </div>
      </CardHeader>

      <CardContent className="pt-5 space-y-3">
        {/* Real Name + Age */}
        <h3 className="text-xl font-bold text-orange-700">
          {profile.name || "Name not set"}, {profile.age}
        </h3>

        {/* Caste + Rasi */}
        <p className="text-gray-700 font-medium">
          {profile.caste} • {profile.rasi}
        </p>

        {/* Location */}
        <p className="text-sm text-gray-600 flex items-center gap-1">
          {profile.city}, {profile.district && `${profile.district},`} Tamil Nadu
        </p>

        {/* Education & Job */}
        <p className="text-sm text-gray-600">
          {profile.education} • {profile.occupation}
        </p>

        <Button className="w-full mt-4 bg-orange-600 hover:bg-orange-700 text-white font-semibold">
          Send Interest
        </Button>
      </CardContent>
    </Card>
  );
}