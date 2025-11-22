import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Heart, Eye, X, MessageCircle } from "lucide-react";

interface Profile {
  id: string;
  gender: string;
  date_of_birth: string;
  height_cm: number | null;
  religion: string | null;
  caste: string | null;
  mother_tongue_id: string | null;
  education: string | null;
  profession: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  photos: string[];
  marital_status: string;
  owner_user_id: string;
}

type MatchCategory = "all" | "new" | "daily" | "mutual" | "preferred";

const matchCategoryColors: Record<MatchCategory, string> = {
  all: "bg-primary/10 text-primary",
  new: "bg-green-500/10 text-green-700 dark:text-green-400",
  daily: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  mutual: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  preferred: "bg-rose-500/10 text-rose-700 dark:text-rose-400",
};

const Matches = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<MatchCategory>("all");
  const [filters, setFilters] = useState({
    ageMin: "",
    ageMax: "",
    religion: "",
    location: "",
  });
  const [motherTongues, setMotherTongues] = useState<any[]>([]);

  useEffect(() => {
    fetchMotherTongues();
  }, []);

  const fetchMotherTongues = async () => {
    const { data } = await supabase
      .from('mother_tongue_master')
      .select('*')
      .eq('is_active', true);
    if (data) setMotherTongues(data);
  };

  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const fetchMatches = async (category: MatchCategory) => {
    if (!user) return;

    setLoading(true);
    try {
      // Fetch user's profile to get preferences
      const { data: userProfile } = await supabase
        .from("profiles")
        .select("gender")
        .eq("owner_user_id", user.id)
        .single();

      if (!userProfile) {
        toast.error("Please complete your profile first");
        navigate("/create-profile");
        return;
      }

      // Build query based on category
      let query = supabase
        .from("profiles")
        .select("*")
        .eq("status", "active")
        .neq("owner_user_id", user.id);

      // Match opposite gender
      const targetGender = userProfile.gender === "male" ? "female" : "male";
      query = query.eq("gender", targetGender);

      // Category-specific filtering
      if (category === "new") {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        query = query.gte("created_at", yesterday.toISOString());
      } else if (category === "mutual") {
        // For mutual matches, we'd need to check interests table
        // Simplified version here
        query = query.limit(20);
      } else if (category === "preferred") {
        // For preferred matches, show more profiles
        query = query.limit(30);
      } else if (category === "daily") {
        query = query.limit(10);
      }

      // Apply additional filters
      if (filters.religion) {
        query = query.eq("religion", filters.religion);
      }

      const { data, error } = await query.limit(50);

      if (error) throw error;

      setProfiles(data || []);
    } catch (error: any) {
      console.error("Error fetching matches:", error);
      toast.error("Failed to load matches");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches(activeTab);
  }, [activeTab, user]);

  const handleSendInterest = async (profileId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase.from("interests").insert({
        sender_user_id: user.id,
        receiver_profile_id: profileId,
        status: "pending",
      });

      if (error) throw error;
      toast.success("Interest sent successfully");
    } catch (error: any) {
      console.error("Error sending interest:", error);
      toast.error("Failed to send interest");
    }
  };

  const handleShortlist = async (profileId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase.from("shortlists").insert({
        user_id: user.id,
        profile_id: profileId,
      });

      if (error) throw error;
      toast.success("Added to shortlist");
    } catch (error: any) {
      console.error("Error adding to shortlist:", error);
      toast.error("Failed to add to shortlist");
    }
  };

  const handleIgnore = async (profileId: string) => {
    setProfiles((prev) => prev.filter((p) => p.id !== profileId));
    toast.success("Profile hidden");
  };

  const clearFilters = () => {
    setFilters({ ageMin: "", ageMax: "", religion: "", location: "" });
    fetchMatches(activeTab);
  };

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">Your Matches</h1>
        <p className="text-muted-foreground">
          Matches are based on your profile and partner preferences.
        </p>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        <Badge variant="outline" className="cursor-pointer hover:bg-accent">
          All Filters
        </Badge>
        <Badge variant="outline" className="cursor-pointer hover:bg-accent">
          Age: 25-30
        </Badge>
        <Badge variant="outline" className="cursor-pointer hover:bg-accent">
          Location
        </Badge>
        <Badge variant="outline" className="cursor-pointer hover:bg-accent">
          Religion
        </Badge>
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="text-muted-foreground hover:text-foreground"
        >
          Clear All
        </Button>
      </div>

      {/* Tabs for Match Categories */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as MatchCategory)}>
        <TabsList className="grid w-full grid-cols-5 mb-6">
          <TabsTrigger value="all">All Matches</TabsTrigger>
          <TabsTrigger value="new">New Matches</TabsTrigger>
          <TabsTrigger value="daily">Daily Recommendations</TabsTrigger>
          <TabsTrigger value="mutual">Mutual Matches</TabsTrigger>
          <TabsTrigger value="preferred">Preferred Matches</TabsTrigger>
        </TabsList>

        {["all", "new", "daily", "mutual", "preferred"].map((category) => (
          <TabsContent key={category} value={category}>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <Skeleton className="h-48 w-full mb-4" />
                      <Skeleton className="h-4 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : profiles.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">No matches found in this category.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {profiles.map((profile) => (
                  <Card key={profile.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative">
                      {/* Match Type Badge */}
                      <Badge
                        className={`absolute top-2 right-2 ${matchCategoryColors[activeTab]}`}
                      >
                        {activeTab === "new" && "New"}
                        {activeTab === "daily" && "Daily Pick"}
                        {activeTab === "mutual" && "Mutual"}
                        {activeTab === "preferred" && "Preferred"}
                        {activeTab === "all" && "Match"}
                      </Badge>

                      {/* Profile Image */}
                      <div className="h-48 bg-muted flex items-center justify-center">
                        {profile.photos && profile.photos.length > 0 ? (
                          <img
                            src={profile.photos[0]}
                            alt="Profile"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-muted-foreground">No Photo</div>
                        )}
                      </div>
                    </div>

                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-lg text-foreground">
                              Profile ID: {profile.id.slice(0, 8)}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {calculateAge(profile.date_of_birth)} yrs, {profile.height_cm || "N/A"} cm
                            </p>
                          </div>
                        </div>

                        <div className="text-sm space-y-1">
                          <p className="text-foreground">
                            <span className="text-muted-foreground">Religion:</span>{" "}
                            {profile.religion || "N/A"}
                          </p>
                          <p className="text-foreground">
                            <span className="text-muted-foreground">Caste:</span>{" "}
                            {profile.caste || "N/A"}
                          </p>
                          {profile.mother_tongue_id && (() => {
                            const mt = motherTongues.find(m => m.id === profile.mother_tongue_id);
                            return mt ? (
                              <p className="text-foreground">
                                <span className="text-muted-foreground">Mother Tongue:</span> {mt.name}
                              </p>
                            ) : null;
                          })()}
                          <p className="text-foreground">
                            <span className="text-muted-foreground">Education:</span>{" "}
                            {profile.education || "N/A"}
                          </p>
                          <p className="text-foreground">
                            <span className="text-muted-foreground">Profession:</span>{" "}
                            {profile.profession || "N/A"}
                          </p>
                          <p className="text-foreground">
                            <span className="text-muted-foreground">Location:</span>{" "}
                            {[profile.city, profile.state, profile.country]
                              .filter(Boolean)
                              .join(", ") || "N/A"}
                          </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="grid grid-cols-2 gap-2 pt-4">
                          <Button
                            size="sm"
                            onClick={() => navigate(`/profile/${profile.id}`)}
                            className="w-full"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View Profile
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleSendInterest(profile.id)}
                            className="w-full"
                          >
                            <Heart className="h-4 w-4 mr-1" />
                            Interest
                          </Button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleShortlist(profile.id)}
                            className="w-full"
                          >
                            <MessageCircle className="h-4 w-4 mr-1" />
                            Shortlist
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleIgnore(profile.id)}
                            className="w-full text-muted-foreground hover:text-destructive"
                          >
                            <X className="h-4 w-4 mr-1" />
                            Ignore
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default Matches;
